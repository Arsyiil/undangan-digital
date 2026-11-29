import type { WeddingConfig } from "@/config/wedding.config";

/** Format tanggal ke UTC dasar ICS: 20270213T010000Z */
function toIcsUtc(date: Date) {
  return date.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
}

/** Escape teks sesuai RFC 5545. */
function esc(text: string) {
  return text.replace(/\\/g, "\\\\").replace(/;/g, "\\;").replace(/,/g, "\\,").replace(/\r?\n/g, "\\n");
}

/** Lipat baris > 75 oktet (RFC 5545 §3.1). */
function fold(line: string) {
  const out: string[] = [];
  let rest = line;
  while (rest.length > 74) {
    out.push(rest.slice(0, 74));
    rest = " " + rest.slice(74);
  }
  out.push(rest);
  return out.join("\r\n");
}

function eventRange(config: WeddingConfig) {
  const start = new Date(config.eventDateIso);
  const end = new Date(start.getTime() + config.calendarDurationHours * 3600 * 1000);
  return { start, end };
}

export function buildIcs(config: WeddingConfig, url?: string) {
  const { start, end } = eventRange(config);
  const uid = `${start.getTime()}-${config.hashtag.replace(/[^a-z0-9]/gi, "").toLowerCase()}@undangan-digital`;
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Undangan Digital//Wedding Invitation//ID",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${uid}`,
    `DTSTAMP:${toIcsUtc(new Date())}`,
    `DTSTART:${toIcsUtc(start)}`,
    `DTEND:${toIcsUtc(end)}`,
    `SUMMARY:${esc(config.calendarTitle)}`,
    `DESCRIPTION:${esc(config.calendarDetails + (url ? `\n\n${url}` : ""))}`,
    `LOCATION:${esc(config.calendarLocation)}`,
    ...(url ? [`URL:${url}`] : []),
    "STATUS:CONFIRMED",
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc("Besok: " + config.calendarTitle)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  return lines.map(fold).join("\r\n") + "\r\n";
}

export function downloadIcs(config: WeddingConfig) {
  const ics = buildIcs(config, typeof window !== "undefined" ? window.location.origin : undefined);
  const blob = new Blob([ics], { type: "text/calendar;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = `${config.calendarTitle.replace(/[^a-z0-9]+/gi, "-").toLowerCase()}.ics`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(href), 1500);
}

export function googleCalendarUrl(config: WeddingConfig) {
  const { start, end } = eventRange(config);
  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: config.calendarTitle,
    dates: `${toIcsUtc(start)}/${toIcsUtc(end)}`,
    details: config.calendarDetails,
    location: config.calendarLocation,
  });
  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}
