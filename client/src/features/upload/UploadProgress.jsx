import { useEffect, useRef, useState } from 'react';

const SLOW_AFTER_MS = 20_000;

/** How far an upload is. `share` is the part sent, from 0 to 1. After that the server still has work to do. */
export function UploadProgress({ share }) {
  const [isSlow, setIsSlow] = useState(false);
  const boxRef = useRef(null);
  useEffect(() => {
    // Out from behind the bottom bar. The braces matter: new browsers return a promise here, and React would call it.
    boxRef.current.scrollIntoView({ block: 'center' });
  }, []);
  useEffect(() => {
    const timer = setTimeout(() => setIsSlow(true), SLOW_AFTER_MS);
    return () => clearTimeout(timer);
  }, []);
  const percent = Math.floor(share * 100);
  const isSent = share >= 1;
  return (
    <div ref={boxRef} className="flex flex-col gap-2">
      <div
        role="progressbar"
        aria-label="Sent"
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-gray-200"
      >
        <div className="h-full rounded-full bg-brand transition-[width] duration-300" style={{ width: `${percent}%` }} />
      </div>
      <p role="status" className="text-sm text-gray-600">
        {isSent ? 'Sent. Saving your paper now.' : 'Sending your files.'} Keep this page open.
        {isSlow && !isSent && ' Your internet is slow, so this is taking longer than usual.'}
      </p>
    </div>
  );
}
