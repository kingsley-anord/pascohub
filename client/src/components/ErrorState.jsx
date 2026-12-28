import { CircleAlert, RotateCw } from 'lucide-react';

import { Button } from '@/components/ui/button';

/** Shows a failed request's own message and a way to try again. */
export function ErrorState({ error, onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center gap-3 rounded-lg border bg-white px-4 py-10 text-center"
    >
      <CircleAlert className="size-8 text-error" aria-hidden="true" />
      <p className="max-w-sm text-gray-800">{error?.message ?? 'Something went wrong. Try again.'}</p>
      {onRetry && (
        <Button variant="outline" onClick={onRetry}>
          <RotateCw aria-hidden="true" />
          Try again
        </Button>
      )}
    </div>
  );
}
