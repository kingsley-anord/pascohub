import { useSyncExternalStore } from 'react';

// "Browse without signing in": remembered on this device until someone logs out.
const KEY = 'pascohub_browsing';

let memoryValue = false; // used when the browser blocks localStorage
const listeners = new Set();

function isBrowsing() {
  try {
    return memoryValue || localStorage.getItem(KEY) !== null;
  } catch {
    return memoryValue;
  }
}

export function setBrowsing(value) {
  memoryValue = value;
  try {
    if (value) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked: the choice lasts until the page reloads.
  }
  listeners.forEach((listener) => listener());
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export const useIsBrowsing = () => useSyncExternalStore(subscribe, isBrowsing, isBrowsing);
