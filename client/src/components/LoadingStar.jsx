import { cn } from '@/lib/utils';

// The star from public/icon.svg, turning around its own middle.
const STAR =
  '43.00,36.00 45.91,43.00 53.46,43.60 47.71,48.53 49.47,55.90 43.00,51.95 36.53,55.90 38.29,48.53 32.54,43.60 40.09,43.00';

/**
 * The app's loading animation (D-042): the logo's star over a rainbow line. `message` says what is loading, on the screen
 * and to screen readers. Without one it is gone, but keep it on the page if you can: screen readers then never miss the
 * next message. `share`, from 0 to 1, makes the line show real progress. `isQuiet` is for all but the first of many.
 */
export function LoadingStar({ message, share, isQuiet = false, className }) {
  return (
    <div className={message ? cn('flex flex-col items-center gap-3 text-center', className) : 'sr-only'}>
      {message && (
        <>
          <svg viewBox="31 35 24 24" aria-hidden="true" className="size-12 text-accent motion-safe:animate-spin">
            <polygon points={STAR} className="fill-current stroke-current" strokeWidth="1.2" strokeLinejoin="round" />
          </svg>
          {share === undefined ? <MovingLine /> : <ProgressLine share={share} />}
        </>
      )}
      <p role={isQuiet ? undefined : 'status'} className="text-sm text-gray-600">
        {message}
      </p>
    </div>
  );
}

const TRACK = 'h-1 w-full max-w-xs overflow-hidden rounded-full bg-gray-200';

function MovingLine() {
  return (
    <div aria-hidden="true" className={TRACK}>
      <div className="rainbow h-full w-2/5 rounded-full motion-safe:animate-loading-line motion-reduce:w-full" />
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
        <div className="rainbow h-full rounded-full transition-[width] duration-100" style={{ width: `${percent}%` }} />
      </div>
      <p aria-hidden="true" className="font-semibold tabular-nums">
        {percent}%
      </p>
    </>
  );
}
