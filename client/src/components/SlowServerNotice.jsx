import { LoaderCircle } from 'lucide-react';

/** The Layout shows this by itself whenever a request has waited 5 seconds (FR-SYS-05). */
export function SlowServerNotice() {
  return (
    <div
      role="status"
      className="flex items-center justify-center gap-2 border-b border-warning bg-white px-4 py-2 text-sm font-medium text-warning"
    >
      <LoaderCircle className="size-5 shrink-0 animate-spin" aria-hidden="true" />
      Waking up the server, this can take up to a minute
    </div>
  );
}
