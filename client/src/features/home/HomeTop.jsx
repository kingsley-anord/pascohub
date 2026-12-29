import { Skeleton } from '@/components/ui/skeleton';
import { ProfileCircle } from '@/features/auth/ProfileCircle';
import { useSession } from '@/features/auth/session';

/** Home's navy top on phones, in place of the header: the logo, the profile and a greeting. */
export function HomeTop() {
  const { status, user } = useSession();
  return (
    <section className="rounded-b-xl bg-linear-to-b from-bar to-bar-end pt-3 pb-14 text-white md:hidden [&_a]:focus-visible:outline-white">
      <div className="page-width">
        <div className="flex items-center justify-between">
          <p className="flex items-center gap-2 text-lg font-bold tracking-tight">
            <img src="/icon.svg" alt="" className="size-9" />
            PascoBooks
          </p>
          <ProfileCircle />
        </div>
        <h1 className="mt-6 text-2xl font-bold wrap-break-word">
          {status === 'restoring' ? <GreetingSkeleton /> : user ? `Hi, ${user.nickname}` : 'Welcome'}
        </h1>
        <p className="mt-1 text-lg">Which paper are you looking for?</p>
      </div>
    </section>
  );
}

function GreetingSkeleton() {
  return (
    <>
      <Skeleton className="h-8 w-40 bg-white/20" />
      <span className="sr-only">Checking your login</span>
    </>
  );
}
