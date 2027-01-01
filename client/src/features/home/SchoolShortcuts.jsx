import { Ellipsis } from 'lucide-react';
import { Link } from 'react-router';

import { SchoolBadge } from '@/features/schools/SchoolBadge';

import { POPULAR_SCHOOLS } from './popularSchoolList';

const CIRCLE = 'aspect-square w-full max-w-14 rounded-full';

/** One tap opens a school's papers. These don't wait for the school list, so they work while it loads or fails. */
export function SchoolShortcuts() {
  return (
    <ul aria-label="Popular schools" className="grid grid-cols-4 gap-x-1 gap-y-3 md:flex md:flex-wrap md:justify-center md:gap-x-6 md:gap-y-4">
      {POPULAR_SCHOOLS.map(({ label, name, slug }) => (
        <Shortcut key={slug} to={`/search?school=${slug}`} label={label} name={name}>
          <SchoolBadge school={{ name, slug }} className={CIRCLE} />
        </Shortcut>
      ))}
      <Shortcut to="/search" label="More" name="search every school">
        <span className={`${CIRCLE} grid place-content-center bg-primary-soft text-brand transition-colors group-hover:bg-gray-200`}>
          <Ellipsis className="size-6" aria-hidden="true" />
        </span>
      </Shortcut>
    </ul>
  );
}

function Shortcut({ to, label, name, children }) {
  return (
    <li>
      <Link
        to={to}
        aria-label={`${label}, ${name}`}
        className="group flex flex-col items-center md:w-14 gap-1.5 rounded-md text-sm font-semibold text-gray-800"
      >
        {children}
        <span className="group-hover:underline">{label}</span>
      </Link>
    </li>
  );
}
