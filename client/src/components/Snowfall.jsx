import { Snowflake } from 'lucide-react';

import { SNOW_MS, useSnowfall } from '@/lib/snowfall';

const FALL_MS = 2000;
const SIZES = ['size-4', 'size-6', 'size-5', 'size-8'];

// Spread by fixed steps that look random. The last flake lands just as the snow ends.
const FLAKES = Array.from({ length: 36 }, (_, index) => ({
  size: SIZES[index % SIZES.length],
  style: {
    left: `${(index * 37) % 100}%`,
    animationDelay: `${((index * 7) % 36) * ((SNOW_MS - FALL_MS) / 35)}ms`,
    animationDuration: `${FALL_MS}ms`,
    '--drift': `${((index * 5) % 9) - 4}rem`,
  },
}));

/**
 * Snow over the screen after startSnowfall() (D-044). In the Layout already. Only decoration: it lets every tap through,
 * screen readers skip it, and people who ask for less motion don't get it. So always show a message as well.
 */
export function Snowfall() {
  const run = useSnowfall();
  if (run === 0) return null;
  return (
    <div key={run} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden motion-reduce:hidden">
      {FLAKES.map(({ size, style }) => (
        <Flake key={style.left} size={size} style={style} />
      ))}
    </div>
  );
}

/** White with a navy edge: one of the two shows on any background, light or dark. */
function Flake({ size, style }) {
  return (
    <span className={`absolute top-0 animate-snow ${size}`} style={style}>
      <Snowflake className="absolute size-full text-bar" strokeWidth={5} />
      <Snowflake className="absolute size-full text-white" strokeWidth={2} />
    </span>
  );
}
