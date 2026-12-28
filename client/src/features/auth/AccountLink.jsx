import { UserRound } from 'lucide-react';
import { Link } from 'react-router';

import { useCurrentUser } from '@/lib/auth';

/** The right end of the header: Log in for guests, the nickname for a signed-in user. */
export function AccountLink() {
  const user = useCurrentUser();
  return (
    <Link
      to={user ? `/u/${user.nickname}` : '/login'}
      className="flex h-11 min-w-0 items-center gap-2 rounded-md px-3 font-semibold hover:bg-primary-dark"
    >
      <UserRound className="size-5 shrink-0" aria-hidden="true" />
      <span className="truncate">{user ? user.nickname : 'Log in'}</span>
    </Link>
  );
}
