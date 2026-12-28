import { Outlet } from 'react-router';

/** Wraps every page. TODO(F-06): if there is a saved token, call getMe() and setSession({ user }). */
export function AuthRoot() {
  return <Outlet />;
}
