/**
 * Backend RSVP & Ucapan untuk undangan digital, berjalan di Google Apps Script.
 * Cara pasang: lihat README.md di folder ini.
 *
 * Tab "RSVP"   : satu baris per perangkat tamu (konfirmasi ulang memperbarui baris yang sama).
 * Tab "Ucapan" : satu baris per ucapan. Hapus centang kolom "Tampilkan" untuk menyembunyikan
 *                ucapan dari website tanpa menghapusnya.
 */

var RSVP_SHEET = "RSVP";
var WISH_SHEET = "Ucapan";
var RSVP_HEADERS = ["Waktu", "Nama", "Kehadiran", "Jumlah", "Nama di link (?to=)", "Diperbarui", "Id perangkat"];
var WISH_HEADERS = ["Waktu", "Nama", "Ucapan", "Kehadiran", "Nama di link (?to=)", "Tampilkan", "Id"];
var STATUS = { hadir: "Hadir", tidak: "Tidak Hadir", ragu: "Masih Ragu" };
var STATUS_BACK = { "Hadir": "hadir", "Tidak Hadir": "tidak", "Masih Ragu": "ragu" };
var MAX_WISHES = 500;

/** Jalankan sekali dari editor (pilih "setup" lalu Run) untuk membuat kedua tab beserta judul kolomnya. */
function setup() {
  sheet_(RSVP_SHEET, RSVP_HEADERS);
  sheet_(WISH_SHEET, WISH_HEADERS);
}

function doGet(e) {
  var action = e && e.parameter && e.parameter.action;
  if (action === "wishes") return json_({ ok: true, wishes: listWishes_() });
  return json_({ ok: true, service: "undangan-rsvp" });
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    var body = JSON.parse((e && e.postData && e.postData.contents) || "{}");
    lock.waitLock(10000);
    if (body.action === "rsvp") return json_(saveRsvp_(body));
    if (body.action === "wish") return json_(saveWish_(body));
    return json_({ ok: false, error: "Aksi tidak dikenal" });
  } catch (err) {
    return json_({ ok: false, error: String(err && err.message ? err.message : err) });
  } finally {
    try { lock.releaseLock(); } catch (ignore) {}
  }
}

function saveRsvp_(b) {
  var name = clean_(b.name, 80);
  var status = STATUS[b.status] ? b.status : "";
  if (!name || !status) return { ok: false, error: "Nama dan kehadiran wajib diisi" };
  var count = status === "tidak" ? 0 : Math.max(1, Math.min(5, Math.floor(Number(b.count) || 1)));
  var id = clean_(b.id, 64);
  var sh = sheet_(RSVP_SHEET, RSVP_HEADERS);
  var now = new Date();

  // Perangkat yang sama mengubah konfirmasinya: perbarui barisnya.
  var row = id ? findRow_(sh, 7, id) : 0;
  if (row) {
    sh.getRange(row, 2, 1, 5).setValues([[name, STATUS[status], count, clean_(b.guest, 80), now]]);
  } else {
    sh.appendRow([now, name, STATUS[status], count, clean_(b.guest, 80), "", id]);
  }
  return { ok: true };
}

function saveWish_(b) {
  var name = clean_(b.name, 80);
  var message = clean_(b.message, 500);
  var status = STATUS[b.attendance] ? b.attendance : "hadir";
  if (!name || message.length < 3) return { ok: false, error: "Nama dan ucapan wajib diisi" };
  var sh = sheet_(WISH_SHEET, WISH_HEADERS);
  var now = new Date();
  var id = "w-" + now.getTime() + "-" + Math.floor(Math.random() * 1e6);
  sh.appendRow([now, name, message, STATUS[status], clean_(b.guest, 80), true, id]);
  sh.getRange(sh.getLastRow(), 6).insertCheckboxes().check();
  return { ok: true, wish: { id: id, name: name, message: message, attendance: status, createdAt: now.toISOString() } };
}

function listWishes_() {
  var sh = sheet_(WISH_SHEET, WISH_HEADERS);
  var n = sh.getLastRow() - 1;
  if (n < 1) return [];
  var rows = sh.getRange(2, 1, n, WISH_HEADERS.length).getValues();
  var out = [];
  for (var i = rows.length - 1; i >= 0 && out.length < MAX_WISHES; i--) {
    var r = rows[i];
    if (r[5] === false || String(r[5]).toUpperCase() === "FALSE") continue; // disembunyikan
    if (!r[1] || !r[2]) continue;
    var when = r[0] instanceof Date ? r[0] : new Date(r[0]);
    out.push({
      id: String(r[6] || "row-" + (i + 2)),
      name: unclean_(r[1]),
      message: unclean_(r[2]),
      attendance: STATUS_BACK[r[3]] || "hadir",
      createdAt: isNaN(when.getTime()) ? new Date().toISOString() : when.toISOString(),
    });
  }
  return out;
}

// ---------- utilitas ----------

function sheet_(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) {
    sh.appendRow(headers);
    sh.getRange(1, 1, 1, headers.length).setFontWeight("bold");
    sh.setFrozenRows(1);
  }
  return sh;
}

function findRow_(sh, col, value) {
  var n = sh.getLastRow() - 1;
  if (n < 1) return 0;
  var vals = sh.getRange(2, col, n, 1).getValues();
  for (var i = 0; i < vals.length; i++) if (String(vals[i][0]) === value) return i + 2;
  return 0;
}

/** Potong panjang, dan cegah teks tamu dibaca sebagai rumus spreadsheet (=, +, -, @). */
function clean_(v, max) {
  var s = String(v == null ? "" : v).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g, "").trim().slice(0, max);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}

function unclean_(v) {
  return String(v == null ? "" : v);
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
