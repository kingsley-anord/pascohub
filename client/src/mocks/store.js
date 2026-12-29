import { ApiError } from '@/lib/ApiError';
import { getToken } from '@/lib/auth';

import courses from './data/courses.json';
import papers from './data/papers.json';
import schools from './data/schools.json';
import users from './data/users.json';

const SAMPLE_PAGE = '/mock/sample-page.svg';
const SAMPLE_PDF = '/mock/sample-paper.pdf';

// The in-memory database behind every mock.js. Writes change it; a page reload resets it.
export const db = {
  schools: structuredClone(schools),
  courses: structuredClone(courses),
  users: structuredClone(users),
  papers: papers.map((paper) => ({
    ...paper,
    files: makeSampleFiles(paper),
    voterIds: [],
    viewKeys: [], // "<userId>:<UTC day>"
    reporterIds: [],
  })),
};

const TOKEN_PREFIX = 'mock-token-';
let lastId = 1000;

export function nextId(prefix) {
  lastId += 1;
  return `${prefix}${lastId}`;
}

function makeSampleFiles({ id, fileKind, fileCount }) {
  if (fileKind === 'PDF') {
    return [{ id: `${id}-f1`, url: SAMPLE_PDF, thumbUrl: null, mimeType: 'application/pdf', order: 1 }];
  }
  return Array.from({ length: fileCount }, (_, index) => ({
    id: `${id}-f${index + 1}`,
    url: SAMPLE_PAGE,
    thumbUrl: SAMPLE_PAGE,
    mimeType: 'image/webp',
    order: index + 1,
  }));
}

// --- Errors ---

export const notFound = (what) => new ApiError('NOT_FOUND', `We can't find that ${what}.`, { status: 404 });

/** Form errors: { fieldName: message }. */
export function validationError(fields) {
  return new ApiError('VALIDATION_ERROR', Object.values(fields)[0], { status: 400, fields });
}

// --- Who is asking ---

export const makeToken = (user) => `${TOKEN_PREFIX}${user.id}`;

/** The signed-in user's row, or null for a guest. */
export function getViewer() {
  const token = getToken();
  return db.users.find((user) => makeToken(user) === token) ?? null;
}

export function requireViewer() {
  const viewer = getViewer();
  if (!viewer) throw new ApiError('UNAUTHENTICATED', 'Log in to continue.', { status: 401 });
  return viewer;
}

// --- Lookups ---

export function findSchool(slug) {
  const school = db.schools.find((row) => row.slug === slug);
  if (!school) throw notFound('school');
  return school;
}

/** A paper the viewer may open: active, or hidden and theirs, or any for an admin (FR-PAP-03). */
export function findPaper(id) {
  const paper = db.papers.find((row) => row.id === id);
  const viewer = getViewer();
  const canSeeHidden = viewer && (viewer.role === 'ADMIN' || viewer.id === paper?.uploaderId);
  if (!paper || (paper.status === 'HIDDEN' && !canSeeHidden)) throw notFound('paper');
  return paper;
}

/** Worked out from active papers, so hiding or deleting one takes its stars off (D-015). */
export function countStars(user) {
  return db.papers
    .filter((paper) => paper.uploaderId === user.id && paper.status === 'ACTIVE')
    .reduce((stars, paper) => stars + paper.viewCount + paper.voteCount * 5, 0);
}

// --- Contract shapes (docs/04-data-contract.md, "Shared objects") ---

export const toCourse = ({ id, code, title }) => ({ id, code, title });

export const toPublicUser = (user) => ({
  nickname: user.nickname,
  stars: countStars(user),
  joinedAt: user.joinedAt,
});

export const toOwnAccount = (user) => ({
  id: user.id,
  nickname: user.nickname,
  email: user.email,
  role: user.role,
  stars: countStars(user),
  joinedAt: user.joinedAt,
});

export function toPaperSummary(paper) {
  const course = db.courses.find((row) => row.id === paper.courseId);
  const school = db.schools.find((row) => row.id === course.schoolId);
  const uploader = db.users.find((row) => row.id === paper.uploaderId);
  return {
    id: paper.id,
    school: { slug: school.slug, name: school.name, shortName: school.shortName },
    course: { code: course.code, title: course.title },
    year: paper.year,
    semester: paper.semester,
    examType: paper.examType,
    level: paper.level,
    uploader: { nickname: uploader.nickname },
    fileKind: paper.fileKind,
    fileCount: paper.files.length,
    // The API has Cloudinary make a picture of a PDF's first page. A PDF uploaded here has none, so it shows the box.
    thumbUrl: paper.files[0].url === SAMPLE_PDF ? SAMPLE_PAGE : paper.files[0].thumbUrl,
    voteCount: paper.voteCount,
    viewCount: paper.viewCount,
    createdAt: paper.createdAt,
  };
}

export function toPaperDetail(paper) {
  const viewer = getViewer();
  return {
    ...toPaperSummary(paper),
    status: paper.status,
    files: paper.files,
    viewer: viewer && {
      hasVoted: paper.voterIds.includes(viewer.id),
      hasReported: paper.reporterIds.includes(viewer.id),
      isOwner: paper.uploaderId === viewer.id,
    },
  };
}
