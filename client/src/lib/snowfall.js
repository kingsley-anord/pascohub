import { useSyncExternalStore } from 'react';

// Kept in memory only, so a refresh or Back never starts it again. The Layout shows it, so it goes on over the next page.
export const SNOW_MS = 3000;

let run = 0; // 0: no snow. Each snowfall has its own number.
let lastRun = 0;
let timer;
const listeners = new Set();

function change(next) {
  run = next;
  listeners.forEach((listener) => listener());
}

/** Lets it snow over the whole screen once. A new one during another starts again from the top. */
export function startSnowfall() {
  clearTimeout(timer);
  lastRun += 1;
  change(lastRun);
  timer = setTimeout(() => change(0), SNOW_MS);
}

export const getSnowfall = () => run;

export function useSnowfall() {
  return useSyncExternalStore(
    (listener) => {
      listeners.add(listener);
      return () => listeners.delete(listener);
    },
    getSnowfall,
    getSnowfall,
  );
}
