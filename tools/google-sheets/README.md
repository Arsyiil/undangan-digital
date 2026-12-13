# RSVP & Ucapan ke Google Sheets

Undangan ini adalah situs statis (tanpa server), jadi RSVP dan ucapan disimpan di Google Sheets
lewat Google Apps Script. Gratis, dan datanya ada di Google Drive Anda sendiri.

Selama `sheetsUrl` di `src/config/wedding.config.ts` masih kosong, situs berjalan dalam **mode contoh**:
RSVP tidak dikirim ke mana pun dan yang tampil adalah ucapan contoh.

## Cara memasang (sekitar 5 menit, sekali saja)

1. Buka <https://sheets.new> dan buat spreadsheet baru, misalnya **"Undangan – RSVP & Ucapan"**.
2. Di spreadsheet itu, pilih menu **Extensions → Apps Script** (Ekstensi → Apps Script).
3. Hapus isi `Code.gs` yang ada, lalu tempel seluruh isi file [`Code.gs`](./Code.gs) dari folder ini. Klik ikon **Save** (disket).
4. Di bilah atas, pilih fungsi **`setup`** lalu klik **Run**.
   Google meminta izin: **Review permissions** → pilih akun Anda → **Advanced** →
   **Go to … (unsafe)** → **Allow**. Peringatan ini muncul karena skripnya buatan sendiri, belum diverifikasi Google.
   Setelah itu tab **RSVP** dan **Ucapan** muncul di spreadsheet.
5. Klik **Deploy → New deployment**. Pada ikon roda gigi, pilih **Web app**, lalu isi:
   - **Execute as:** *Me*
   - **Who has access:** *Anyone* (wajib, agar tamu tanpa akun Google bisa mengirim)
   Klik **Deploy**, lalu salin **Web app URL** (berakhiran `/exec`).
6. Tempel URL itu di `src/config/wedding.config.ts`:
   ```ts
   sheetsUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
   ```
   Commit dan push. GitHub Pages akan terbit ulang otomatis dalam sekitar 1–2 menit.

Uji cepat: buka URL `/exec` di browser. Hasilnya harus `{"ok":true,"service":"undangan-rsvp"}`.

## Sehari-hari

- **RSVP:** satu baris per perangkat tamu. Kalau tamu menekan "Ubah Konfirmasi" lalu mengirim lagi
  dari HP yang sama, barisnya diperbarui, bukan ditambah. Jumlah orang untuk "Tidak Hadir" dicatat 0.
  Total tamu yang hadir: `=SUMIF(C:C;"Hadir";D:D)`.
- **Ucapan:** hapus centang kolom **Tampilkan** untuk menyembunyikan ucapan yang tidak pantas dari
  website. Datanya tetap tersimpan.
- Kolom **Nama di link (?to=)** berisi nama dari link undangan yang dibuka tamu, berguna untuk
  mencocokkan dengan daftar undangan.

## Kalau `Code.gs` diubah

Edit di Apps Script, lalu **Deploy → Manage deployments → ✏️ (edit) → Version: New version → Deploy**.
Cara ini membuat URL `/exec` tetap sama. Jangan buat "New deployment" lagi, karena itu menghasilkan URL baru.

## Catatan keamanan

URL `/exec` terlihat oleh siapa pun yang membuka kode situs. Akibatnya, orang bisa mengirim RSVP atau
ucapan palsu, tapi tidak bisa membaca tab RSVP dan tidak bisa mengubah atau menghapus data.
Yang bisa dibaca publik hanya ucapan yang centang **Tampilkan**-nya aktif.
