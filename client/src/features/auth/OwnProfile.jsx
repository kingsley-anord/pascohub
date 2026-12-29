import { Navigate } from 'react-router';

import { useSession } from './session';

/** `/profile`: sends a signed-in person to their own page. RequireAuth around it asks guests to log in first. */
export function OwnProfile() {
  const { user } = useSession();
  return <Navigate to={`/u/${user.nickname}`} replace />;
}
