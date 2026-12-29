/**
 * The 20 schools the school field shows before anyone types, in this order: [short name, address (slug)].
 * The short name also shows next to the school's name. A server test checks that they are all in the real list.
 */
export const WELL_KNOWN_SCHOOLS = [
  ['UG', 'university-of-ghana'],
  ['KNUST', 'kwame-nkrumah-university-of-science-and-technology'],
  ['UCC', 'university-of-cape-coast'],
  ['GCTU', 'ghana-communication-technology-university'],
  ['UEW', 'university-of-education-winneba'],
  ['UMaT', 'university-of-mines-and-technology'],
  ['UDS', 'university-for-development-studies'],
  ['UPSA', 'university-of-professional-studies-accra'],
  ['GIMPA', 'ghana-institute-of-management-and-public-administration'],
  ['UHAS', 'university-of-health-and-allied-science'],
  ['UENR', 'university-of-energy-and-natural-resources'],
  ['UniMAC', 'university-of-media-arts-and-communication'],
  ['AAMUSTED', 'akenten-appiah-menka-university-of-skills-training-and-entrepreneurial-development'],
  ['CKT-UTAS', 'c-k-tedam-university-of-technology-and-applied-sciences'],
  ['UBIDS', 's-d-dombo-university-of-business-and-integrated-development-studies'],
  ['ATU', 'accra-technical-university'],
  ['KsTU', 'kumasi-technical-university'],
  ['TTU', 'takoradi-technical-university'],
  ['KTU', 'koforidua-technical-university'],
  ['Ashesi', 'ashesi-university'],
];

const shortNames = new Map(WELL_KNOWN_SCHOOLS.map(([shortName, slug]) => [slug, shortName]));

export const isWellKnown = ({ slug }) => shortNames.has(slug);

/** Most schools have no short name in the database. The well-known ones have theirs above. */
export const getShortName = ({ shortName, slug }) => shortName ?? shortNames.get(slug);

/** "University of Ghana (UG)", or just the name. */
export function describeSchool(school) {
  const { name } = school;
  const short = getShortName(school);
  return short && !name.startsWith(short) ? `${name} (${short})` : name;
}

/** The well-known schools among all `schools`, in the order above. */
export function pickWellKnown(schools) {
  const bySlug = new Map(schools.map((school) => [school.slug, school]));
  return WELL_KNOWN_SCHOOLS.map(([, slug]) => bySlug.get(slug)).filter(Boolean);
}
