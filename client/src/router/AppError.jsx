import { ErrorState } from '@/components/ErrorState';

/** The last resort when a page crashes or its code can't load. The details are in the console. */
export function AppError() {
  return (
    <main className="mx-auto max-w-lg px-4 py-10">
      <ErrorState
        error={{ message: "This page didn't load. Check your connection and try again." }}
        onRetry={() => window.location.reload()}
      />
    </main>
  );
}
