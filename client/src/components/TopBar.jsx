import { useLocation } from 'react-router';

import { findTab } from './tabs';

/**
 * The parts of the top bar that Header and Home's navy top share. On phones, the outer columns are always equally wide,
 * so the tab's name is in the exact middle and nothing can overlap: a very narrow screen cuts the app's name short.
 */
export const BAR = '@container grid h-14 grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-x-2';

/** The icon and the app's name, smaller on phones to leave room for the tab's name. */
export function Brand() {
  return (
    <span className="flex min-w-0 items-center gap-2 text-lg font-bold tracking-tight max-md:gap-1 max-md:text-sm max-md:@sm:gap-1.5 max-md:@sm:text-base">
      <img src="/icon.svg" alt="" className="size-9 max-md:size-6 max-md:@sm:size-7" />
      <span className="truncate">PascoBooks</span>
    </span>
  );
}

/** Screen readers skip it: the page's own heading and the marked tab in the bottom bar already say it. */
export function TabName() {
  const tab = findTab(useLocation().pathname);
  return (
    <p aria-hidden="true" className="col-start-2 text-sm font-medium whitespace-nowrap @sm:text-base md:hidden">
      {tab?.label}
    </p>
  );
}
