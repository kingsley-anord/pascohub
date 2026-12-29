import { Trophy } from 'lucide-react';
import { Link } from 'react-router';

import { StarCount } from '@/components/StarCount';
import { Card } from '@/components/ui/card';
import { cn } from '@/lib/utils';

const ORDER = ['order-2', 'order-1', 'order-3']; // the first in the middle
// By rank, so people who share a rank stand equally high.
const STEPS = { 1: 'h-24 bg-primary text-white', 2: 'h-16 bg-primary-soft text-brand', 3: 'h-11 bg-primary-soft text-brand' };

/** The first three people, or fewer, on steps. Screen readers and the keyboard get them in order of rank. */
export function Podium({ rows, yourName }) {
  return (
    <Card className="overflow-hidden px-3 pt-4 md:px-6">
      <ol aria-label="Top of the leaderboard" className="flex items-end justify-center gap-2 md:gap-4">
        {rows.map((row, index) => (
          <Place key={row.nickname} row={row} isYou={row.nickname === yourName} className={ORDER[index]} />
        ))}
      </ol>
    </Card>
  );
}

function Place({ row: { rank, nickname, stars }, isYou, className }) {
  return (
    <li className={cn('relative flex w-1/3 min-w-0 flex-col items-center gap-1 text-center', className)}>
      <span className="sr-only">Rank {rank}</span>
      {rank === 1 && <Trophy className="size-8 text-accent" aria-hidden="true" />}
      <Link
        to={`/u/${nickname}`}
        className="line-clamp-2 max-w-full text-sm font-semibold wrap-anywhere text-gray-900 after:absolute after:inset-0 after:rounded-t-md focus-visible:outline-none focus-visible:after:outline-2 focus-visible:after:-outline-offset-2 focus-visible:after:outline-ring md:text-base"
      >
        {nickname}
      </Link>
      {isYou && <span className="text-sm font-medium text-brand">(you)</span>}
      <StarCount stars={stars} />
      <span
        aria-hidden="true"
        className={cn('mt-1 grid w-full place-content-center rounded-t-md text-2xl font-bold tabular-nums', STEPS[rank])}
      >
        {rank}
      </span>
    </li>
  );
}
