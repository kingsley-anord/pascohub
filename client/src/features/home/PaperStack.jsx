import { Star, ThumbsUp } from 'lucide-react';

import { cn } from '@/lib/utils';

const SHEET = 'absolute inset-y-0 left-1/2 w-48 -translate-x-1/2 rounded-md border bg-white shadow-md';
const LINES = ['w-full', 'w-5/6', 'w-full', 'w-2/3', 'w-full', 'w-3/4'];

/** A picture of question papers beside the search, on wide screens. Decoration only. */
export function PaperStack({ className }) {
  return (
    <div aria-hidden="true" className={cn('relative h-64', className)}>
      <div className={cn(SHEET, '-rotate-12')} />
      <div className={cn(SHEET, 'rotate-6')} />
      <div className={cn(SHEET, '-rotate-2 p-5')}>
        <div className="mx-auto h-3 w-24 rounded-sm bg-primary" />
        <div className="mt-5 flex flex-col gap-3">
          {LINES.map((width, index) => (
            <div key={index} className={cn('h-2 rounded-sm bg-gray-200', width)} />
          ))}
        </div>
        <div className="absolute inset-x-5 bottom-5 flex items-center justify-between">
          <ThumbsUp className="size-5 text-primary" />
          <Star className="size-6 fill-accent text-accent" />
        </div>
      </div>
    </div>
  );
}
