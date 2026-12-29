import { cn } from '@/lib/utils';

/** The one h1 on a page. Also sets the browser tab's title. `isInTopBar`: on phones the top bar already shows this name, so only screen readers get the h1. */
export function PageHeader({ title, description, action, isInTopBar = false }) {
  return (
    <header className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
      <title>{`${title} | PascoBooks`}</title>
      <div>
        <h1 className={cn('text-2xl font-bold text-gray-900', isInTopBar && 'max-md:sr-only')}>{title}</h1>
        {description && <p className={cn('mt-1 max-w-prose text-gray-600', isInTopBar && 'max-md:mt-0')}>{description}</p>}
      </div>
      {action}
    </header>
  );
}
