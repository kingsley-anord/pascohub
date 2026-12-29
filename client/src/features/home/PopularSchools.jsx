import { Link } from 'react-router';

import { POPULAR_SCHOOLS } from './schoolShortcuts';

/** One tap opens a school's papers. These don't wait for the school list, so they work while it loads or fails. */
export function PopularSchools() {
  return (
    <ul aria-label="Popular schools" className="flex gap-2 md:justify-center">
      {POPULAR_SCHOOLS.map(({ label, name, slug }) => (
        <li key={slug} className="flex-auto md:flex-none">
          <Link
            to={`/search?school=${slug}`}
            aria-label={`${label}, ${name}`}
            className="flex h-11 items-center justify-center rounded-full border bg-card px-1 text-sm font-semibold text-primary shadow-xs transition-colors hover:border-primary md:px-6"
          >
            {label}
          </Link>
        </li>
      ))}
    </ul>
  );
}
