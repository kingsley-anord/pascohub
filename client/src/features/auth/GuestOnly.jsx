import { Outlet } from 'react-router';

/** Wraps log in and sign up. TODO(F-06): send signed-in users to Home. Lets everyone in until then. */
export function GuestOnly() {
  return <Outlet />;
}
