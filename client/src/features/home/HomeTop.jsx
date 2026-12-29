import { UserRound } from 'lucide-react';
import { Link } from 'react-router';

import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/features/auth/session';

/** Home's navy top: a greeting and, on phones, the logo and the profile in place of the header. */
export function HomeTop() {
  const { status, user } = useSession();
  return (
    <section className="rounded-b-3xl bg-primary-deep pt-3 pb-24 text-white md:pt-10 md:text-center">
      <div className="page-width">
        <div className="flex items-center justify-between md:hidden">
          <p className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <img src="/icon.svg" alt="" className="size-9" />
            PascoHub
          </p>
          <ProfileCircle status={status} user={user} />
        </div>
        <h1 className="mt-6 text-2xl font-bold wrap-break-word md:mt-0">
          {status === 'restoring' ? <GreetingSkeleton /> : user ? `Hi, ${user.nickname}` : 'Welcome'}
        </h1>
        <p className="mt-1 text-lg text-gray-200">Which paper are you looking for?</p>
      </div>
    </section>
  );
}

function ProfileCircle({ status, user }) {
  if (status === 'restoring') return <Skeleton className="size-11 rounded-full bg-white/20" />;
  return (
    <Link
      to={user ? `/u/${user.nickname}` : '/login'}
      className="grid size-11 place-content-center rounded-full border border-white/40 bg-white/10 text-lg font-bold hover:bg-white/20 focus-visible:outline-white"
    >
      {user ? <span aria-hidden="true">{user.nickname[0].toUpperCase()}</span> : <UserRound aria-hidden="true" />}
      <span className="sr-only">{user ? 'Your profile' : 'Log in'}</span>
    </Link>
  );
}

function GreetingSkeleton() {
  return (
    <>
      <Skeleton className="h-8 w-40 bg-white/20 md:mx-auto" />
      <span className="sr-only">Checking your login</span>
    </>
  );
}
