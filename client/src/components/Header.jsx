import { Link, NavLink } from 'react-router';

import { AccountLink } from '@/features/auth/AccountLink';
import { ProfileCircle } from '@/features/auth/ProfileCircle';
import { cn } from '@/lib/utils';

const LINKS = [
  { to: '/search', label: 'Search' },
  { to: '/upload', label: 'Upload' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

/** The top bar. On phones the name is in the exact middle and the page links are in BottomNav instead. Home has its own top there. */
export function Header({ isHome = false }) {
  return (
    <header
      className={cn(
        'bg-bar pt-[env(safe-area-inset-top)] text-white [&_a]:focus-visible:-outline-offset-2 [&_a]:focus-visible:outline-white',
        isHome && 'max-md:hidden',
      )}
    >
      {/* On phones: an empty column as wide as the profile's, so the name can't be pushed off centre. */}
      <div className="page-width grid grid-cols-[1fr_auto_1fr] items-center md:flex md:gap-x-6">
        <Link to="/" className="col-start-2 flex h-14 shrink-0 items-center gap-2 text-lg font-bold tracking-tight">
          <img src="/icon.svg" alt="" className="size-9" />
          PascoBooks
        </Link>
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
        <div className="justify-self-end md:hidden">
          <ProfileCircle />
        </div>
        {/* Takes the space that is left, so a long nickname is cut short instead of adding a row. */}
        <div className="hidden min-w-0 flex-1 basis-0 justify-end md:flex">
          <AccountLink />
        </div>
      </div>
    </header>
  );
}
