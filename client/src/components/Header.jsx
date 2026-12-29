import { Link, NavLink } from 'react-router';

import { AccountMenu } from '@/components/AccountMenu';
import { cn } from '@/lib/utils';

import { BAR, Brand, TabName } from './TopBar';

const LINKS = [
  { to: '/search', label: 'Search' },
  { to: '/upload', label: 'Upload' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

/**
 * The top bar. On phones it has the open tab's name in the exact middle, and the page links are in BottomNav instead.
 * Home has its own top there; on wide screens its navy top continues right under this bar, in the same colour.
 */
export function Header({ isHome = false }) {
  return (
    <header
      className={cn(
        'bg-bar pt-[env(safe-area-inset-top)] text-white [&_a]:focus-visible:-outline-offset-2 [&_a]:focus-visible:outline-white',
        isHome && 'max-md:hidden',
      )}
    >
      <div className={cn('page-width md:flex md:gap-x-6', BAR)}>
        <Link to="/" className="flex h-14 max-w-full min-w-0 items-center justify-self-start md:shrink-0">
          <Brand />
        </Link>
        <TabName />
        <nav aria-label="Main" className="hidden md:flex">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className="flex h-14 items-center border-b-4 border-transparent px-3 font-semibold hover:bg-white/10 aria-[current=page]:border-white"
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <div className="col-start-3 justify-self-end md:ml-auto">
          <AccountMenu />
        </div>
      </div>
    </header>
  );
}
