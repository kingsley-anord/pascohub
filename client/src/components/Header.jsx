import { Link, NavLink } from 'react-router';

import { AccountLink } from '@/features/auth/AccountLink';
import { cn } from '@/lib/utils';

const LINKS = [
  { to: '/search', label: 'Search' },
  { to: '/upload', label: 'Upload' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

/**
 * The top bar. On phones the page links are in BottomNav instead. `isHome`: Home's own top section has the logo and
 * the profile on phones, so the bar only shows on wide screens, in the same navy.
 */
export function Header({ isHome = false }) {
  return (
    <header
      className={cn(
        'pt-[env(safe-area-inset-top)] text-white [&_a]:focus-visible:-outline-offset-2 [&_a]:focus-visible:outline-white',
        isHome ? 'hidden bg-primary-deep md:block' : 'bg-primary',
      )}
    >
      <div className="page-width flex items-center gap-x-6">
        <Link to="/" className="flex h-14 shrink-0 items-center gap-2 text-lg font-bold tracking-tight">
          <img src="/icon.svg" alt="" className="size-9" />
          PascoHub
        </Link>
        <nav aria-label="Main" className="hidden md:flex">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className="flex h-14 items-center border-b-4 border-transparent px-3 font-semibold hover:bg-primary-dark aria-[current=page]:border-white"
            >
              {label}
            </NavLink>
          ))}
        </nav>
        {/* Takes the space that is left, so a long nickname is cut short instead of adding a row. */}
        <div className="flex min-w-0 flex-1 basis-0 justify-end">
          <AccountLink />
        </div>
      </div>
    </header>
  );
}
