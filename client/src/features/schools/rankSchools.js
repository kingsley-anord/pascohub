import { isWellKnown } from './wellKnownSchools';

const NO_MATCH = 6;

/** `K.N.U.S.T` becomes `knust`; `University of Education, Winneba` loses its comma. */
export function normaliseSchoolText(text) {
  return text
    .toLowerCase()
    .replace(/\./g, '')
    .replace(/[,\-\u2013\u2014]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function rankSchool(school, query) {
  const name = normaliseSchoolText(school.name);
  const shortNames = [school.shortName ?? '', ...school.aliases].map(normaliseSchoolText);
  if (shortNames.includes(query)) return 1;
  if (shortNames.some((shortName) => shortName.startsWith(query))) return 2;
  if (name.startsWith(query)) return 3;
  if (name.split(' ').some((word) => word.startsWith(query))) return 4;
  if (name.includes(query)) return 5;
  return NO_MATCH;
}

/** Every school that matches what was typed, best first (docs/05-frontend.md, "School search ranking"). */
export function rankSchools(schools, text) {
  const query = normaliseSchoolText(text);
  if (!query) return [];
  return schools
    .map((school) => ({ school, rank: rankSchool(school, query), isOther: !isWellKnown(school) }))
    .filter(({ rank }) => rank !== NO_MATCH)
    .toSorted((a, b) => a.rank - b.rank || a.isOther - b.isOther || a.school.name.localeCompare(b.school.name))
    .map(({ school }) => school);
}
