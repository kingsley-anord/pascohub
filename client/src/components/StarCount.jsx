import { Star } from 'lucide-react';

/** A person's stars. The only place, with other star icons, that uses the amber accent. */
export function StarCount({ stars }) {
  return (
    <span className="inline-flex items-center gap-1.5 font-semibold tabular-nums">
      <Star className="size-5 fill-accent text-accent" aria-hidden="true" />
      {stars.toLocaleString('en-GB')}
      <span className="sr-only">{stars === 1 ? 'star' : 'stars'}</span>
    </span>
  );
}
