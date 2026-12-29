// Everything on the Free textbooks page (/books). To add a library, give it a key in LIBRARIES, then list it under
// the subjects it covers. To add a subject, add it to SUBJECTS.
//
// Rules (D-036): only free libraries that publish or list books legally, and only links to their own pages: never a
// copy of a book. Open every link before adding it. If a subject page can't be checked, leave it out: the library's
// homepage is always shown under "Every subject".

export const LIBRARIES = {
  openstax: {
    name: 'OpenStax',
    about: 'Free, peer-reviewed textbooks for first courses. Read online or download a PDF.',
    url: 'https://openstax.org/',
  },
  openTextbookLibrary: {
    name: 'Open Textbook Library',
    about: 'Open textbooks from many universities, with reviews by lecturers.',
    url: 'https://open.umn.edu/opentextbooks',
  },
  libreTexts: {
    name: 'LibreTexts',
    about: 'Textbooks to read online, in one library for each subject.',
    url: 'https://libretexts.org/',
  },
  doab: {
    name: 'DOAB',
    about: 'Directory of Open Access Books: academic books for further reading, from many publishers.',
    url: 'https://doabooks.org/',
  },
};

/** `part` names the section of a library when one subject has several. */
export const SUBJECTS = [
  {
    name: 'Mathematics and statistics',
    links: [
      { library: 'openstax', url: 'https://openstax.org/subjects/math' },
      { library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/mathematics' },
      { library: 'libreTexts', url: 'https://math.libretexts.org/' },
    ],
  },
  {
    name: 'Computer science and IT',
    links: [
      { library: 'openstax', url: 'https://openstax.org/subjects/computer-science' },
      {
        library: 'openTextbookLibrary',
        url: 'https://open.umn.edu/opentextbooks/subjects/computer-science-information-systems',
      },
      { library: 'libreTexts', url: 'https://eng.libretexts.org/Bookshelves/Computer_Science' },
    ],
  },
  {
    name: 'Engineering',
    links: [
      { library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/engineering' },
      { library: 'libreTexts', url: 'https://eng.libretexts.org/Bookshelves' },
    ],
  },
  {
    name: 'Science',
    links: [
      { library: 'openstax', url: 'https://openstax.org/subjects/science' },
      { library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/natural-sciences' },
      { library: 'libreTexts', part: 'Biology', url: 'https://bio.libretexts.org/' },
      { library: 'libreTexts', part: 'Chemistry', url: 'https://chem.libretexts.org/' },
      { library: 'libreTexts', part: 'Physics', url: 'https://phys.libretexts.org/' },
    ],
  },
  {
    name: 'Nursing and health',
    links: [
      { library: 'openstax', url: 'https://openstax.org/subjects/nursing' },
      { library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/medicine' },
      { library: 'libreTexts', url: 'https://med.libretexts.org/' },
    ],
  },
  {
    name: 'Business and accounting',
    links: [
      { library: 'openstax', url: 'https://openstax.org/subjects/business' },
      { library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/business' },
      { library: 'libreTexts', url: 'https://biz.libretexts.org/' },
    ],
  },
  {
    name: 'Social sciences',
    links: [
      { library: 'openstax', url: 'https://openstax.org/subjects/social-sciences' },
      { library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/social-sciences' },
      { library: 'libreTexts', url: 'https://socialsci.libretexts.org/' },
    ],
  },
  {
    name: 'Humanities',
    links: [
      { library: 'openstax', url: 'https://openstax.org/subjects/humanities' },
      { library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/humanities' },
      { library: 'libreTexts', url: 'https://human.libretexts.org/' },
    ],
  },
  {
    name: 'Education',
    links: [{ library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/education' }],
  },
  {
    name: 'Law',
    links: [{ library: 'openTextbookLibrary', url: 'https://open.umn.edu/opentextbooks/subjects/law' }],
  },
];
