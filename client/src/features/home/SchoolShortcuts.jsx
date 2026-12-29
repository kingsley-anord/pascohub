import { Cog, Ellipsis, Landmark, RadioTower, Waves } from 'lucide-react';
import { Link } from 'react-router';

import { POPULAR_SCHOOLS } from './popularSchoolList';

const ICONS = { GCTU: RadioTower, KNUST: Cog, UG: Landmark, UCC: Waves };

/** One tap opens a school's papers. These don't wait for the school list, so they work while it loads or fails. */
export function SchoolShortcuts() {
  return (
    <ul aria-label="Popular schools" className="grid grid-cols-5 gap-2 md:flex md:justify-center md:gap-6">
      {POPULAR_SCHOOLS.map(({ label, name, slug }) => (
        <Shortcut key={slug} to={`/search?school=${slug}`} icon={ICONS[label]} label={label} name={name} />
      ))}
      <Shortcut to="/search" icon={Ellipsis} label="More" name="search every school" />
    </ul>
  );
}

function Shortcut({ to, icon: Icon, label, name }) {
  return (
    <li>
      <Link
        to={to}
        aria-label={`${label}, ${name}`}
        className="group flex flex-col items-center md:w-14 gap-1.5 rounded-md text-sm font-semibold text-gray-800"
      >
        <span className="grid aspect-square w-full max-w-14 place-content-center rounded-full bg-primary-soft text-brand transition-colors group-hover:bg-gray-200">
          <Icon className="size-6" aria-hidden="true" />
        </span>
        {label}
      </Link>
    </li>
  );
}
