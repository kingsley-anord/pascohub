import { Link, NavLink } from 'react-router';

import { AccountLink } from '@/features/auth/AccountLink';

const LINKS = [
  { to: '/search', label: 'Search' },
  { to: '/upload', label: 'Upload' },
  { to: '/leaderboard', label: 'Leaderboard' },
];

/** The top bar. On phones the page links sit in a second row, so nothing hides behind a menu. */
export function Header() {
  return (
    <header className="bg-primary text-white [&_a]:focus-visible:-outline-offset-2 [&_a]:focus-visible:outline-white">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-x-6 px-4 md:flex-nowrap">
        <Link to="/" className="flex h-14 items-center text-lg font-bold tracking-tight">
          PascoHub
        </Link>
        <nav aria-label="Main" className="order-last flex w-full md:order-none md:w-auto">
          {LINKS.map(({ to, label }) => (
            <NavLink
              key={to}
              to={to}
              className="flex h-11 flex-1 items-center justify-center border-b-4 border-transparent px-3 text-sm font-semibold hover:bg-primary-dark aria-[current=page]:border-white md:h-14 md:flex-none md:text-base"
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
