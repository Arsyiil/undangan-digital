const rtf = new Intl.RelativeTimeFormat("id-ID", { numeric: "auto" });

const UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000],
  ["month", 2592000],
  ["week", 604800],
  ["day", 86400],
  ["hour", 3600],
  ["minute", 60],
];

/** "3 hari yang lalu", "baru saja", dst. */
export function timeAgo(iso: string, now: number) {
  const diff = (new Date(iso).getTime() - now) / 1000;
  for (const [unit, sec] of UNITS) {
    if (Math.abs(diff) >= sec) return rtf.format(Math.round(diff / sec), unit);
  }
  return "baru saja";
}

export function pad2(n: number) {
  return String(Math.max(0, n)).padStart(2, "0");
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");
}

/** Tanggal acara singkat untuk pita monogram, mis. "03 · 01 · 2027" (WIB). */
export function ribbonDate(iso: string) {
  const p = new Intl.DateTimeFormat("en-GB", { day: "2-digit", month: "2-digit", year: "numeric", timeZone: "Asia/Jakarta" }).formatToParts(new Date(iso));
  return p.filter((x) => x.type !== "literal").map((x) => x.value).join(" · ");
}
