import { ChevronUp, Ellipsis } from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router';

import { SchoolBadge } from '@/features/schools/SchoolBadge';
import { cn } from '@/lib/utils';

import { POPULAR_SCHOOLS } from './popularSchoolList';

const CIRCLE = 'aspect-square w-full max-w-14 rounded-full';

const SHOWN_FIRST = 4;

const LABEL = 'group flex w-full flex-col items-center gap-1.5 rounded-md text-sm font-semibold text-gray-800 md:w-14';

/**
 * One tap opens a school's papers: four schools at first, and More shows all the well-known ones.
 * These don't wait for the school list, so they work while it loads or fails.
 */
export function SchoolShortcuts() {
  const [isOpen, setIsOpen] = useState(false);
  const schools = isOpen ? POPULAR_SCHOOLS : POPULAR_SCHOOLS.slice(0, SHOWN_FIRST);
  return (
    <div className="flex flex-col items-center gap-3">
      <ul
        aria-label="Popular schools"
        className={cn(
          'grid w-full gap-x-1 gap-y-3 md:flex md:flex-wrap md:justify-center md:gap-x-6 md:gap-y-4',
          isOpen ? 'grid-cols-4' : 'grid-cols-5',
        )}
      >
        {schools.map(({ label, name, slug }) => (
          <Shortcut key={slug} to={`/search?school=${slug}`} label={label} name={name}>
            <SchoolBadge school={{ name, slug }} className={CIRCLE} />
          </Shortcut>
        ))}
        <li>
          <button type="button" aria-expanded={isOpen} onClick={() => setIsOpen(!isOpen)} className={LABEL}>
            <span className={`${CIRCLE} grid place-content-center bg-primary-soft text-brand transition-colors group-hover:bg-gray-200`}>
              {isOpen ? <ChevronUp className="size-6" aria-hidden="true" /> : <Ellipsis className="size-6" aria-hidden="true" />}
            </span>
            <span className="group-hover:underline">{isOpen ? 'Less' : 'More'}</span>
          </button>
        </li>
      </ul>
      {isOpen && <p className="text-sm text-gray-700">Not here? Type its name in the search box above.</p>}
    </div>
  );
}

function Shortcut({ to, label, name, children }) {
  return (
    <li>
      <Link
        to={to}
        aria-label={`${label}, ${name}`}
        className={LABEL}
      >
        {children}
        <span className="group-hover:underline">{label}</span>
      </Link>
    </li>
  );
}
