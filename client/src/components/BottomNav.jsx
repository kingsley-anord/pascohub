import { House, Search, SquarePlus, Trophy, UserRound } from 'lucide-react';
import { NavLink } from 'react-router';

import { useSession } from '@/features/auth/session';
import { cn } from '@/lib/utils';

/**
 * The main links on phones: a floating glass bar the page scrolls behind. It is sticky, so it stays in view but
 * still takes its own space under the page, and the end of a page can scroll clear of it.
 */
export function BottomNav() {
  const { user } = useSession();
  // `isFilled`: the active icon is solid. The others would lose their shape.
  const links = [
    { to: '/', label: 'Home', icon: House, isFilled: true },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/upload', label: 'Upload', icon: SquarePlus },
    { to: '/leaderboard', label: 'Leaders', icon: Trophy, isFilled: true },
    { to: user ? `/u/${user.nickname}` : '/profile', label: 'Profile', icon: UserRound, isFilled: true }, // guests log in first
  ];
  return (
    <nav aria-label="Main" className="floating-bar glass z-30 rounded-3xl p-1 md:hidden">
      <ul className="flex">
        {links.map(({ to, label, icon: Icon, isFilled }) => (
          <li key={label} className="min-w-0 flex-1">
            {/* gray-800 and primary-dark stay readable on the glass even over black. */}
            <NavLink
              to={to}
              className="group flex h-15 flex-col items-center justify-center gap-0.5 rounded-2xl text-sm font-medium text-gray-800 transition-colors duration-200 focus-visible:-outline-offset-2 aria-[current=page]:text-primary-dark"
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
