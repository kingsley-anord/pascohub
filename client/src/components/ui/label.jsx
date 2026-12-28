import { Label as LabelPrimitive } from 'radix-ui';

import { cn } from '@/lib/utils';

function Label({ className, ...props }) {
  return (
    <LabelPrimitive.Root className={cn('text-sm font-semibold text-gray-800', className)} {...props} />
  );
}

export { Label };
