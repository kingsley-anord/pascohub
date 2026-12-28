import { cn } from '@/lib/utils';

/** A grey block in the shape of what is loading. */
function Skeleton({ className, ...props }) {
  return (
    <div aria-hidden="true" className={cn('animate-pulse rounded-md bg-gray-200', className)} {...props} />
  );
}

export { Skeleton };
