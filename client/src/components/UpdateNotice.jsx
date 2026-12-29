import { useRegisterSW } from 'virtual:pwa-register/react';

import { Button } from '@/components/ui/button';

/** Starts the service worker, and offers a new version of the app when there is one. In the Layout already. */
export function UpdateNotice() {
  const {
    needRefresh: [isReady, setIsReady],
    updateServiceWorker,
  } = useRegisterSW();
  if (!isReady) return null;
  return (
    <div
      role="status"
      className="flex flex-wrap items-center justify-center gap-x-4 gap-y-2 border-b bg-primary-soft px-4 py-2 text-sm font-medium text-primary"
    >
      A new version of PascoHub is ready
      <span className="flex gap-2">
        <Button onClick={() => updateServiceWorker(true)}>Update</Button>
        <Button variant="ghost" onClick={() => setIsReady(false)}>
          Later
        </Button>
      </span>
    </div>
  );
}
