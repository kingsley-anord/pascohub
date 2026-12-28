const MAX_SHOWN = 8;
const NO_MATCH = 5;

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
  if (name.startsWith(query)) return 2;
  if (name.split(' ').some((word) => word.startsWith(query))) return 3;
  if (name.includes(query)) return 4;
  return NO_MATCH;
}

/** The schools to show for what was typed, best first (docs/05-frontend.md, "School search ranking"). */
export function rankSchools(schools, text) {
  const query = normaliseSchoolText(text);
  if (!query) return [];
  return schools
    .map((school) => ({ school, rank: rankSchool(school, query) }))
    .filter(({ rank }) => rank !== NO_MATCH)
    .toSorted((a, b) => a.rank - b.rank || a.school.name.localeCompare(b.school.name))
    .slice(0, MAX_SHOWN)
    .map(({ school }) => school);
}
