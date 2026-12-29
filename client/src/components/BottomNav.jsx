import { House, Search, SquarePlus, Trophy } from 'lucide-react';
import { NavLink } from 'react-router';

import { cn } from '@/lib/utils';

// `isFilled`: the active icon is solid. The others would lose their shape.
const LINKS = [
  { to: '/', label: 'Home', icon: House, isFilled: true },
  { to: '/search', label: 'Search', icon: Search },
  { to: '/upload', label: 'Upload', icon: SquarePlus }, // guests log in first
  { to: '/leaderboard', label: 'Leaders', icon: Trophy, isFilled: true },
];

/**
 * The main links on phones: a floating glass bar the page scrolls behind. It is sticky, so it stays in view but
 * still takes its own space under the page, and the end of a page can scroll clear of it. Your own page is in AccountMenu.
 */
export function BottomNav() {
  return (
    <nav aria-label="Main" className="floating-bar glass z-30 rounded-xl p-1 md:hidden">
      <ul className="flex">
        {LINKS.map(({ to, label, icon: Icon, isFilled }) => (
          <li key={label} className="min-w-0 flex-1">
            {/* gray-800 and primary-dark stay readable on the glass even over black. */}
            <NavLink
              to={to}
              className="group flex h-15 flex-col items-center justify-center gap-0.5 rounded-md text-sm font-medium text-gray-800 transition-colors duration-200 focus-visible:-outline-offset-2 aria-[current=page]:text-brand-strong"
            >
              <span className="relative grid h-8 w-13 place-content-center">
                <span className="absolute inset-0 scale-75 rounded-full bg-primary opacity-0 transition duration-200 ease-out group-aria-[current=page]:scale-100 group-aria-[current=page]:opacity-100" />
                <Icon
                  className={cn(
                    'relative size-6 transition-colors duration-200 group-aria-[current=page]:text-white',
                    isFilled && 'group-aria-[current=page]:fill-current',
                  )}
                  aria-hidden="true"
                />
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
