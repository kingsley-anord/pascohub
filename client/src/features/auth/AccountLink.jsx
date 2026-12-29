import { UserRound } from 'lucide-react';
import { Link } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';

import { useSession } from './session';

/** In the header on wide screens: your own page, which has Log out, or Log in for guests. Phones: Profile in BottomNav. */
export function AccountLink() {
  const { status, user } = useSession();
  if (status === 'restoring') return <Skeleton className="h-5 w-24 bg-white/30" />;
  return (
    <Link
      to={user ? `/u/${user.nickname}` : '/login'}
      className="flex h-11 min-w-0 items-center gap-2 rounded-md px-3 font-semibold hover:bg-white/10"
    >
      <UserRound className="size-5 shrink-0" aria-hidden="true" />
      <span className="truncate">{user ? user.nickname : 'Log in'}</span>
    </Link>
  );
}
