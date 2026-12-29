import { Navigate, Outlet, useLocation } from 'react-router';

import { ErrorState } from '@/components/ErrorState';

import { toLogin } from './nextPath';
import { restoreSession, useSession } from './session';
import { SessionLoading } from './SessionLoading';

/** Wraps pages for signed-in users. Guests log in first and then come back. */
export function RequireAuth() {
  const { status, error } = useSession();
  const location = useLocation();
  if (status === 'user') return <Outlet />;
  if (status === 'restoring') return <SessionLoading />;
  if (status === 'failed') return <ErrorState error={error} onRetry={restoreSession} />;
  return <Navigate to={toLogin(location)} replace />;
}
