import { Outlet } from 'react-router';

/** Wraps pages for signed-in users. TODO(F-06): send guests to /login?next=<page>. Lets everyone in until then. */
export function RequireAuth() {
  return <Outlet />;
}
