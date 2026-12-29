import { Navigate, Outlet, useLocation } from 'react-router';

import { readNext } from './nextPath';
import { useSession } from './session';
import { SessionLoading } from './SessionLoading';

/** Wraps log in and sign up. As soon as someone is signed in, it sends them to `next` or Home. */
export function GuestOnly() {
  const { status } = useSession();
  const { search } = useLocation();
  if (status === 'user') return <Navigate to={readNext(search)} replace />;
  if (status === 'restoring') return <SessionLoading />;
  return <Outlet />;
}
