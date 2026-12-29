import { getShortName } from './wellKnownSchools';

const SKIPPED_WORDS = ['of', 'and', 'the', 'for', 'in'];
const MAX_INITIALS = 4;
const MAX_SHORT_NAME = 6; // longer ones can't be read in a small circle

// Whole class names, or Tailwind doesn't find them.
const COLOURS = [
  'bg-badge-blue',
  'bg-badge-teal',
  'bg-badge-green',
  'bg-badge-olive',
  'bg-badge-brown',
  'bg-badge-red',
  'bg-badge-pink',
  'bg-badge-purple',
];

function makeInitials(name) {
  return name
    .replace(/\(.*$/, '')
    .split(/\s+/)
    .filter((word) => /^[a-z0-9]/i.test(word) && !SKIPPED_WORDS.includes(word.toLowerCase()))
    .slice(0, MAX_INITIALS)
    .map((word) => word[0].toUpperCase())
    .join('');
}

/** `KNUST`, `CKT` for CKT-UTAS, `AAM` for AAMUSTED, or the initials of a school without a short name. */
export function getBadgeText(school) {
  const [short] = (getShortName(school) ?? '').split('-');
  if (!short) return makeInitials(school.name);
  return short.length > MAX_SHORT_NAME ? short.slice(0, 3) : short;
}

/** Always the same colour for the same school, on every device: it is worked out from the slug, which never changes. */
export function getBadgeColour({ slug }) {
  const sum = [...slug].reduce((total, letter) => (total * 31 + letter.charCodeAt(0)) % 1_000_003, 0);
  return COLOURS[sum % COLOURS.length];
}
