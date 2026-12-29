import { LogOut, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';

import { logOut } from './logOut';
import { useSession } from './session';

const ITEM = 'flex h-11 min-w-0 items-center gap-2 rounded-md px-3 font-semibold hover:bg-white/10';

/** The right end of the header on wide screens: Log in for guests, or the nickname and Log out. Phones: ProfileCircle. */
export function AccountLink() {
  const navigate = useNavigate();
  const { status, user } = useSession();

  if (status === 'restoring') return <Skeleton className="h-5 w-24 bg-white/30" />;
  if (!user) {
    return (
      <Link to="/login" className={ITEM}>
        <UserRound className="size-5 shrink-0" aria-hidden="true" />
        Log in
      </Link>
    );
  }

  return (
    <div className="flex min-w-0 items-center">
      <Link to={`/u/${user.nickname}`} className={ITEM}>
        <UserRound className="size-5 shrink-0" aria-hidden="true" />
        <span className="truncate">{user.nickname}</span>
      </Link>
      <button
        type="button"
        onClick={() => logOut(navigate)}
        className="grid size-11 shrink-0 place-content-center rounded-md hover:bg-white/10 focus-visible:-outline-offset-2 focus-visible:outline-white"
      >
        <LogOut className="size-5" aria-hidden="true" />
        <span className="sr-only">Log out</span>
      </button>
    </div>
  );
}
