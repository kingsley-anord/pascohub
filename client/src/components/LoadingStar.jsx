import { useId } from 'react';

import { cn } from '@/lib/utils';

// The star from public/icon.svg, turning around its own middle.
const STAR =
  '43.00,36.00 45.91,43.00 53.46,43.60 47.71,48.53 49.47,55.90 43.00,51.95 36.53,55.90 38.29,48.53 32.54,43.60 40.09,43.00';

const COLOURS = ['red', 'orange', 'yellow', 'green', 'blue', 'indigo', 'violet'];

/**
 * The app's loading animation (D-042, D-043): the logo's star over a line, both in rainbow colours. `message` says what is loading, on the screen
 * and to screen readers. Without one it is gone, but keep it on the page if you can: screen readers then never miss the
 * next message. `share`, from 0 to 1, makes the line show real progress. `isQuiet` is for all but the first of many.
 */
export function LoadingStar({ message, share, isQuiet = false, className }) {
  return (
    <div className={message ? cn('flex flex-col items-center gap-3 text-center', className) : 'sr-only'}>
      {message && (
        <>
          <RainbowStar />
          {share === undefined ? <MovingLine /> : <ProgressLine share={share} />}
        </>
      )}
      <p role={isQuiet ? undefined : 'status'} className="text-sm text-gray-600">
        {message}
      </p>
    </div>
  );
}

function RainbowStar() {
  const id = useId(); // there can be more than one star on a page
  const paint = `url(#${id})`;
  return (
    <svg viewBox="31 35 24 24" aria-hidden="true" className="size-12 motion-safe:animate-spin">
      <linearGradient id={id}>
        {COLOURS.map((colour, index) => (
          <stop key={colour} offset={index / (COLOURS.length - 1)} stopColor={`var(--c-rainbow-${colour})`} />
        ))}
      </linearGradient>
      <polygon points={STAR} fill={paint} stroke={paint} strokeWidth="1.2" strokeLinejoin="round" />
    </svg>
  );
}

const TRACK = 'h-1.5 w-full max-w-xs overflow-hidden rounded-full border bg-card';

/** The colours, flowing through the box around them. */
const Rainbow = () => <div className="rainbow h-full motion-safe:animate-rainbow" />;

function MovingLine() {
  return (
    <div aria-hidden="true" className={TRACK}>
      <div className="h-full w-1/2 overflow-hidden rounded-full motion-safe:animate-loading-line motion-reduce:w-full">
        <Rainbow />
      </div>
    </div>
  );
}

function ProgressLine({ share }) {
  const percent = Math.floor(share * 100);
  return (
    <>
      <div
        role="progressbar"
        aria-label="Sent"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className={TRACK}
      >
        <div className="h-full overflow-hidden rounded-full transition-[width] duration-100" style={{ width: `${percent}%` }}>
          <Rainbow />
        </div>
      </div>
      <p aria-hidden="true" className="font-semibold tabular-nums">
        {percent}%
      </p>
    </>
  );
}
