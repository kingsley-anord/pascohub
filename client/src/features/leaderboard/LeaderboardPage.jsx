import { Trophy } from 'lucide-react';
import { Link } from 'react-router';

import { EmptyState } from '@/components/EmptyState';
import { ErrorState } from '@/components/ErrorState';
import { PageHeader } from '@/components/PageHeader';
import { StarCount } from '@/components/StarCount';
import { Card } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { useSession } from '@/features/auth/session';
import { cn } from '@/lib/utils';
import { useRequest } from '@/lib/useRequest';

import { getLeaderboard } from './api';
import { Podium } from './Podium';

const ON_PODIUM = 3;

/** S-08: the 50 people with the most stars. The first three are on the podium, the others in the list below it. */
export default function LeaderboardPage() {
  const { user } = useSession();
  const { data, error, isLoading, retry } = useRequest('leaderboard', getLeaderboard);
  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      <PageHeader title="Leaderboard" isInTopBar description="The 50 people with the most stars. Share papers to earn yours." />
      {isLoading && <LeaderboardSkeleton />}
      {error && <ErrorState error={error} onRetry={retry} />}
      {data?.items.length === 0 && <NoStars />}
      {data?.items.length > 0 && <Podium rows={data.items.slice(0, ON_PODIUM)} yourName={user?.nickname} />}
      {data?.items.length > ON_PODIUM && (
        <Card>
          <ol className="divide-y">
            {data.items.slice(ON_PODIUM).map((row) => (
              <Row key={row.nickname} row={row} isYou={row.nickname === user?.nickname} />
            ))}
          </ol>
        </Card>
      )}
    </div>
  );
}

function Row({ row: { rank, nickname, stars }, isYou }) {
  return (
    <li
      className={cn(
        'relative flex min-h-14 items-center gap-3 px-3 py-2 first:rounded-t-lg last:rounded-b-lg hover:bg-gray-50 md:gap-4 md:px-4',
        isYou && 'bg-primary-soft hover:bg-primary-soft',
      )}
    >
      <span
        className={cn(
          'grid size-9 shrink-0 place-content-center rounded-full font-semibold text-gray-600 tabular-nums',
          rank <= 3 && 'bg-primary text-white', // someone who shares a place with the podium,
        )}
      >
        <span className="sr-only">Rank </span>
        {rank}
      </span>
      <span className="flex min-w-0 flex-1 items-center gap-2">
        <Link
          to={`/u/${nickname}`}
          className="truncate font-semibold text-gray-900 after:absolute after:inset-0 focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring"
        >
          {nickname}
        </Link>
        {isYou && <span className="shrink-0 text-sm font-medium text-brand">(you)</span>}
      </span>
      <StarCount stars={stars} />
    </li>
  );
}

function NoStars() {
  return <EmptyState icon={Trophy} title="No stars yet" description="The first people to earn some will show here." />;
}

function LeaderboardSkeleton() {
  return (
    <div role="status" aria-label="Loading the leaderboard" className="flex flex-col gap-6">
      <Skeleton className="h-52 rounded-lg" />
      <Card className="divide-y">
        {Array.from({ length: 5 }, (_, index) => (
          <div key={index} className="flex min-h-14 items-center gap-3 px-3 py-2 md:gap-4 md:px-4">
            <Skeleton className="size-9 rounded-full" />
            <Skeleton className="h-5 w-32" />
            <Skeleton className="ml-auto h-5 w-14" />
          </div>
        ))}
      </Card>
    </div>
  );
}
