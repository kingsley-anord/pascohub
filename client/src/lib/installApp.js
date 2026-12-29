import { useSyncExternalStore } from 'react';

// Chrome and Edge offer to install the app with an event, which has to be kept for when the person asks for it.
// Safari has no such thing: there we can only explain the steps.

const KEY = 'pascohub_installed'; // tells a normal tab that the app is on this device

let offer = null;
let isInstalled = false;
const listeners = new Set();

function update(changes) {
  if ('offer' in changes) offer = changes.offer;
  if ('isInstalled' in changes) isInstalled = changes.isInstalled;
  listeners.forEach((listener) => listener());
}

function remember(value) {
  try {
    if (value) localStorage.setItem(KEY, '1');
    else localStorage.removeItem(KEY);
  } catch {
    // Storage is blocked: a later visit shows Install app again, with the steps.
  }
}

function wasInstalled() {
  try {
    return localStorage.getItem(KEY) !== null;
  } catch {
    return false;
  }
}

/** Called once, before the app is drawn: the browser's offer can come early. */
export function watchInstall() {
  const isOpenAsApp = window.matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
  // Only browsers that also say when the app is gone again can be believed later.
  if (isOpenAsApp && 'onbeforeinstallprompt' in window) remember(true);
  update({ isInstalled: isOpenAsApp || wasInstalled() });

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault(); // no banner by itself: the account menu has Install app
    remember(false); // the browser only offers it when the app is not installed
    update({ offer: event, isInstalled: false });
  });
  window.addEventListener('appinstalled', () => {
    remember(true);
    update({ offer: null, isInstalled: true });
  });
}

/** Opens the browser's own install question. Returns false where there is none, so the steps can be shown. */
export function askToInstall() {
  if (!offer) return false;
  offer.prompt();
  update({ offer: null }); // each offer works once
  return true;
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function useIsInstalled() {
  return useSyncExternalStore(subscribe, () => isInstalled, () => isInstalled);
}
