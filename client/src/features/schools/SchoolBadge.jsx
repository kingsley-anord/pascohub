import { useState } from 'react';

import { cn } from '@/lib/utils';

import { getBadgeColour, getBadgeText } from './badge';

const FONT_SIZES = { 4: 12.5, 5: 11, 6: 10 }; // by number of letters, in a circle 44 wide

/**
 * A school's logo from public/school-logos, or else a coloured circle with its short name or initials. Only decoration:
 * the school's name must be next to it. The list of logos is made when the app is built, so a school without one
 * never costs a request. Give another size with `className`.
 */
export function SchoolBadge({ school, className = 'size-11' }) {
  const [isBroken, setIsBroken] = useState(false); // such as offline
  if (__SCHOOL_LOGOS__.includes(school.slug) && !isBroken) {
    return (
      <img
        src={`/school-logos/${school.slug}.png`}
        alt=""
        width="44"
        height="44"
        loading="lazy"
        decoding="async"
        onError={() => setIsBroken(true)}
        className={cn('shrink-0 rounded-full border bg-white object-contain p-1', className)}
      />
    );
  }
  const text = getBadgeText(school);
  return (
    <svg viewBox="0 0 44 44" aria-hidden="true" className={cn('shrink-0 rounded-full text-white', getBadgeColour(school), className)}>
      <text
        x="22"
        y="22"
        dy="0.36em"
        textAnchor="middle"
        fontSize={FONT_SIZES[text.length] ?? 15}
        className="fill-current font-bold"
      >
        {text}
      </text>
    </svg>
  );
}
