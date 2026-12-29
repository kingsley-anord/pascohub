import { useSyncExternalStore } from 'react';

import { applyTheme } from './applyTheme';
import { THEME_KEY } from './themeKey';

let memoryTheme = null; // used when the browser blocks localStorage
const listeners = new Set();

const clean = (value) => (value === 'light' || value === 'dark' ? value : 'device');

/** 'light', 'dark' or 'device'. Kept on this device only (D-045). */
export function getTheme() {
  try {
    return clean(localStorage.getItem(THEME_KEY) ?? memoryTheme);
  } catch {
    return clean(memoryTheme);
  }
}

function show() {
  applyTheme(getTheme());
  listeners.forEach((listener) => listener());
}

export function setTheme(theme) {
  memoryTheme = theme;
  try {
    if (theme === 'device') localStorage.removeItem(THEME_KEY);
    else localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage is blocked: the choice lasts until the page reloads.
  }
  show();
}

/** Called once, before the app is drawn: a choice made in another tab counts here too. */
export function watchTheme() {
  window.addEventListener('storage', ({ key }) => {
    if (key !== THEME_KEY && key !== null) return;
    memoryTheme = null;
    show();
  });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useTheme() {
  return useSyncExternalStore(subscribe, getTheme, getTheme);
}
