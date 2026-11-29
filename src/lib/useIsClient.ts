import { useSyncExternalStore } from "react";

const noop = () => () => {};

/** true setelah hidrasi di browser, false saat render server. */
export function useIsClient() {
  return useSyncExternalStore(
    noop,
    () => true,
    () => false,
  );
}
