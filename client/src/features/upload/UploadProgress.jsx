import { useEffect, useRef, useState } from 'react';

import { LoadingStar } from '@/components/LoadingStar';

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
  const isSent = share >= 1;
  return (
    <div ref={boxRef}>
      <LoadingStar
        share={share}
        message={
          <>
            {isSent ? 'Sent. Saving your paper now.' : 'Sending your files.'} Keep this page open.
            {isSlow && !isSent && ' Your internet is slow, so this is taking longer than usual.'}
          </>
        }
      />
    </div>
  );
}
