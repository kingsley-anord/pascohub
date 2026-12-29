import { LogOut, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';

import { logOut } from './logOut';
import { useSession } from './session';

const ITEM = 'flex h-11 min-w-0 items-center gap-2 rounded-md px-3 font-semibold hover:bg-primary-dark';

/**
 * The right end of the header: Log in for guests, the nickname and Log out for a signed-in user. On phones a
 * signed-in user has Profile in the bottom bar instead, with Log out on that page.
 */
export function AccountLink() {
  const navigate = useNavigate();
  const { status, user } = useSession();

  if (status === 'restoring') return <Skeleton className="hidden h-5 w-24 bg-white/30 md:block" />;
  if (!user) {
    return (
      <Link to="/login" className={ITEM}>
        <UserRound className="size-5 shrink-0" aria-hidden="true" />
        Log in
      </Link>
    );
  }

  return (
    <div className="hidden min-w-0 items-center md:flex">
      <Link to={`/u/${user.nickname}`} className={ITEM}>
        <UserRound className="size-5 shrink-0" aria-hidden="true" />
        <span className="truncate">{user.nickname}</span>
      </Link>
      <button
        type="button"
        onClick={() => logOut(navigate)}
        className="grid size-11 shrink-0 place-content-center rounded-md hover:bg-primary-dark focus-visible:-outline-offset-2 focus-visible:outline-white"
      >
        <LogOut className="size-5" aria-hidden="true" />
        <span className="sr-only">Log out</span>
      </button>
    </div>
  );
}
