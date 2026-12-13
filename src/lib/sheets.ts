import type { Wish } from "@/config/wedding.config";

/**
 * Klien untuk Web App Google Apps Script (tools/google-sheets/Code.gs).
 *
 * POST dikirim sebagai text/plain agar browser tidak melakukan preflight CORS
 * (Apps Script tidak menjawab OPTIONS). Apps Script membalas lewat redirect ke
 * script.googleusercontent.com yang mengizinkan semua origin, jadi balasannya bisa dibaca.
 */

type Attendance = Wish["attendance"];

export type RsvpPayload = { id: string; name: string; status: Attendance; count: number; guest: string };
export type WishPayload = { name: string; message: string; attendance: Attendance; guest: string };

type Reply = { ok: boolean; error?: string; wishes?: Wish[]; wish?: Wish };

async function call(url: string, init?: RequestInit): Promise<Reply> {
  const res = await fetch(url, { redirect: "follow", ...init });
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = (await res.json()) as Reply;
  if (!data.ok) throw new Error(data.error || "Gagal");
  return data;
}

const post = (url: string, body: object) =>
  call(url, { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: JSON.stringify(body) });

export async function fetchWishes(url: string): Promise<Wish[]> {
  const sep = url.includes("?") ? "&" : "?";
  const data = await call(`${url}${sep}action=wishes`, { cache: "no-store" });
  return data.wishes ?? [];
}

export const sendRsvp = (url: string, payload: RsvpPayload) => post(url, { action: "rsvp", ...payload });

export async function sendWish(url: string, payload: WishPayload): Promise<Wish | undefined> {
  return (await post(url, { action: "wish", ...payload })).wish;
}

/** Id acak per perangkat, supaya "Ubah Konfirmasi" memperbarui baris RSVP yang sama, bukan menambah baris baru. */
export function rsvpDeviceId(): string {
  const KEY = "rsvp-id";
  try {
    let id = localStorage.getItem(KEY);
    if (!id) {
      id = crypto.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(KEY, id);
    }
    return id;
  } catch {
    return `${Date.now()}-${Math.random().toString(36).slice(2)}`;
  }
}
