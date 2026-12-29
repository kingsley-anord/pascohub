import { Skeleton } from '@/components/ui/skeleton';

/** Shown by pages that must know who is signed in, while we find out. */
export function SessionLoading() {
  return (
    <div role="status" aria-label="Checking your login" className="mx-auto flex max-w-xl flex-col gap-6">
      <Skeleton className="h-8 w-48" />
      <Skeleton className="h-11" />
      <Skeleton className="h-11" />
      <Skeleton className="h-11" />
    </div>
  );
}
