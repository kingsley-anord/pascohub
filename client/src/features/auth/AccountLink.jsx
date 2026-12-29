import { LogOut, UserRound } from 'lucide-react';
import { Link } from 'react-router';
import { toast } from 'sonner';

import { Skeleton } from '@/components/ui/skeleton';
import { clearSession } from '@/lib/auth';

import { useSession } from './session';

const ITEM = 'flex h-11 min-w-0 items-center gap-2 rounded-md px-3 font-semibold hover:bg-primary-dark';

/** The right end of the header: Log in for guests, the nickname and Log out for a signed-in user. */
export function AccountLink() {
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

  /** Public pages stay open and load again as a guest sees them; the others ask for a login. */
  function logOut() {
    clearSession();
    toast.success('You are logged out');
  }

  return (
    <div className="flex min-w-0 items-center">
      <Link to={`/u/${user.nickname}`} className={ITEM}>
        <UserRound className="size-5 shrink-0" aria-hidden="true" />
        <span className="truncate">{user.nickname}</span>
      </Link>
      <button
        type="button"
        onClick={logOut}
        className="grid size-11 shrink-0 place-content-center rounded-md hover:bg-primary-dark focus-visible:-outline-offset-2 focus-visible:outline-white"
      >
        <LogOut className="size-5" aria-hidden="true" />
        <span className="sr-only">Log out</span>
      </button>
    </div>
  );
}
