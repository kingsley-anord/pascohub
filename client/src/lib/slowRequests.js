import { useSyncExternalStore } from 'react';

// The API sleeps when idle. A request still waiting after 5 seconds turns the notice on (FR-SYS-05).
export const SLOW_AFTER_MS = 5000;

let slowCount = 0;
const listeners = new Set();

function change(by) {
  slowCount += by;
  listeners.forEach((listener) => listener());
}

/** Watches one request and returns its result unchanged. */
export async function trackSlow(promise) {
  let isSlow = false;
  const timer = setTimeout(() => {
    isSlow = true;
    change(1);
  }, SLOW_AFTER_MS);
  try {
    return await promise;
  } finally {
    clearTimeout(timer);
    if (isSlow) change(-1);
  }
}

export function isServerSlow() {
  return slowCount > 0;
}

export function useIsServerSlow() {
  return useSyncExternalStore((listener) => {
    listeners.add(listener);
    return () => listeners.delete(listener);
  }, isServerSlow);
}
