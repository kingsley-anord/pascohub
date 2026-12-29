import { useEffect } from 'react';
import { Outlet } from 'react-router';

import { restoreSession } from './session';

/** Wraps every page: signs a returning person back in. Public pages don't wait for it. */
export function AuthRoot() {
  useEffect(() => restoreSession(), []);
  return <Outlet />;
}
