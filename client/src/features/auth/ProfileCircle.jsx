import { UserRound } from 'lucide-react';
import { Link } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';

import { useSession } from './session';

/** The right end of the header on phones: your own page, or log in for guests. */
export function ProfileCircle() {
  const { status, user } = useSession();
  if (status === 'restoring') return <Skeleton className="size-11 rounded-full bg-white/20" />;
  return (
    <Link
      to={user ? `/u/${user.nickname}` : '/login'}
      className="grid size-11 place-content-center rounded-full border border-white/40 bg-white/10 text-lg font-bold hover:bg-white/20"
    >
      {user ? <span aria-hidden="true">{user.nickname[0].toUpperCase()}</span> : <UserRound aria-hidden="true" />}
      <span className="sr-only">{user ? 'Your profile' : 'Log in'}</span>
    </Link>
  );
}
