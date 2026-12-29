import { useSyncExternalStore } from 'react';

import { getToken, setSession, useCurrentUser, useHasToken } from '@/lib/auth';

import { getMe } from './api';

// When the app opens with a saved token, we ask the API who it belongs to.
let request = null;
let restoreError = null;
const listeners = new Set();

function setRestoreError(error) {
  restoreError = error;
  listeners.forEach((listener) => listener());
}

/** Safe to call again: it asks once, and again only after a failure. */
export function restoreSession() {
  if (!getToken() || request) return;
  setRestoreError(null);
  request = getMe()
    .then(setSession)
    .catch((error) => {
      request = null;
      setRestoreError(error); // a bad token is already forgotten, so this only matters for other failures
    });
}

function subscribe(listener) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

/** `status`: 'user', 'guest', 'restoring' (a saved token, not checked yet) or 'failed' (see `error`). */
export function useSession() {
  const user = useCurrentUser();
  const hasToken = useHasToken();
  const error = useSyncExternalStore(subscribe, () => restoreError);
  if (user) return { status: 'user', user };
  if (!hasToken) return { status: 'guest' };
  return error ? { status: 'failed', error } : { status: 'restoring' };
}
