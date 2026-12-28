// Turns schools.json and school-aliases.json into database rows (docs/04-data-contract.md, "Seeding schools").

const SKIPPED_WORDS = ['of', 'and', 'the', 'for', 'in'];

function removeBrackets(name) {
  let text = name;
  while (/\([^()]*\)/.test(text)) text = text.replace(/\([^()]*\)/g, ' ');
  return text.replace(/\(.*$/, ''); // one school's name has a bracket that never closes
}

/** "Kwame Nkrumah University of Science and Technology" gives "knust". */
export function makeAcronym(name) {
  return removeBrackets(name)
    .replace(/[.,]/g, '')
    .toLowerCase()
    .split(/\s+/)
    .filter((word) => /^[a-z0-9]/.test(word) && !SKIPPED_WORDS.includes(word)) // a dash alone is no word
    .map((word) => word[0])
    .join('');
}

export function makeSlug(name) {
  return name
    .toLowerCase()
    .replace(/&/g, 'and')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
}

function makeAliases({ name, shortName }, extraAliases) {
  const acronym = makeAcronym(name);
  const short = shortName?.toLowerCase().replace(/\./g, '');
  return [...new Set([acronym.length >= 2 && acronym, short, ...extraAliases].filter(Boolean))];
}

export function buildSchoolRows(schools, extras) {
  const extraByName = new Map(extras.map((extra) => [extra.name, extra]));
  const usedSlugs = new Set();

  const rows = schools.map((school) => {
    const extra = extraByName.get(school.name);
    extraByName.delete(school.name);

    const shortName = school.shortName ?? extra?.shortName ?? null;
    const baseSlug = makeSlug(school.name);
    let slug = baseSlug;
    for (let count = 2; usedSlugs.has(slug); count += 1) slug = `${baseSlug}-${count}`;
    usedSlugs.add(slug);

    return {
      name: school.name,
      shortName,
      aliases: makeAliases({ name: school.name, shortName }, extra?.aliases ?? []),
      slug,
      category: school.category,
    };
  });

  if (extraByName.size > 0) {
    const names = [...extraByName.keys()].join(', ');
    throw new Error(`school-aliases.json has names that are not in schools.json: ${names}`);
  }
  return rows;
}
