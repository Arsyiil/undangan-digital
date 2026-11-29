import { useSyncExternalStore } from "react";

/**
 * Jam bersama berbasis useSyncExternalStore: satu interval untuk semua pemakai,
 * nilai null saat render server sehingga tidak ada hydration mismatch.
 */
const listeners = new Set<() => void>();
let timer: ReturnType<typeof setInterval> | null = null;
let current = 0;

function subscribe(cb: () => void) {
  listeners.add(cb);
  if (!timer) {
    current = Math.floor(Date.now() / 1000) * 1000;
    timer = setInterval(() => {
      current = Math.floor(Date.now() / 1000) * 1000;
      listeners.forEach((l) => l());
    }, 1000);
  }
  return () => {
    listeners.delete(cb);
    if (listeners.size === 0 && timer) {
      clearInterval(timer);
      timer = null;
    }
  };
}

function getSnapshot() {
  if (!current) current = Math.floor(Date.now() / 1000) * 1000;
  return current;
}

export function useNow(): number | null {
  return useSyncExternalStore(subscribe, getSnapshot, () => null);
}
