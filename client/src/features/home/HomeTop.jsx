import { AccountMenu } from '@/components/AccountMenu';
import { BAR, Brand, TabName } from '@/components/TopBar';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/features/auth/session';

/**
 * Home's navy top, with a greeting. On phones it is also the header, with the same bar. From 768 px the
 * real header sits right above it in the same colour, so the two look like one.
 */
export function HomeTop() {
  const { status, user } = useSession();
  return (
    <section className="rounded-b-xl bg-linear-to-b from-bar to-bar-end pb-14 text-white md:pt-10 md:pb-18">
      <div className="page-width">
        <div className={`${BAR} md:hidden`}>
          <Brand />
          <TabName />
          <div className="justify-self-end">
            <AccountMenu />
          </div>
        </div>
        {/* On wide screens as wide as the search box below it, so they start at the same place. */}
        <div className="mt-6 md:mx-auto md:mt-0 md:max-w-2xl">
          <h1 className="text-2xl font-bold wrap-break-word md:text-4xl">
            {status === 'restoring' ? <GreetingSkeleton /> : user ? `Hi, ${user.nickname}` : 'Welcome'}
          </h1>
          <p className="mt-1 text-lg">Which paper are you looking for?</p>
        </div>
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
