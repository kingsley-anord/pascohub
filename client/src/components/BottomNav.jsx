import { House, Search, Trophy, Upload, UserRound } from 'lucide-react';
import { NavLink } from 'react-router';

import { useSession } from '@/features/auth/session';

/** The main links on phones. Sticky, so it stays in view but still takes its own space under the page. */
export function BottomNav() {
  const { user } = useSession();
  const links = [
    { to: '/', label: 'Home', icon: House },
    { to: '/search', label: 'Search', icon: Search },
    { to: '/upload', label: 'Upload', icon: Upload },
    { to: '/leaderboard', label: 'Leaders', icon: Trophy },
    { to: user ? `/u/${user.nickname}` : '/profile', label: 'Profile', icon: UserRound }, // guests log in first
  ];
  return (
    <nav
      aria-label="Main"
      className="sticky bottom-0 z-30 border-t bg-white pr-[env(safe-area-inset-right)] pb-[env(safe-area-inset-bottom)] pl-[env(safe-area-inset-left)] md:hidden"
    >
      <ul className="flex">
        {links.map(({ to, label, icon: Icon }) => (
          <li key={label} className="min-w-0 flex-1">
            <NavLink
              to={to}
              className="group flex h-16 flex-col items-center justify-center gap-0.5 text-sm font-medium text-gray-700 focus-visible:-outline-offset-2 aria-[current=page]:text-primary"
            >
              <span className="rounded-full px-4 py-1 transition-colors group-aria-[current=page]:bg-primary-soft">
                <Icon className="size-6" aria-hidden="true" />
              </span>
              {label}
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
