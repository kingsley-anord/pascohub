import { AppError } from '../../lib/AppError.js';
import { prisma } from '../../lib/prisma.js';
import { findSchoolId } from '../schools/schools.service.js';

const PAGE_SIZE = 20;

// Public fields only: never the uploader's email or id (FR-SYS-02).
const summaryFields = {
  id: true,
  year: true,
  semester: true,
  examType: true,
  level: true,
  voteCount: true,
  viewCount: true,
  createdAt: true,
  course: {
    select: { code: true, title: true, school: { select: { slug: true, name: true, shortName: true } } },
  },
  uploader: { select: { nickname: true } },
  // The first file gives the thumbnail and the kind; lists never load the full images (FR-SRCH-04).
  files: { select: { thumbUrl: true, mimeType: true }, orderBy: { order: 'asc' }, take: 1 },
  _count: { select: { files: true } },
};

const detailFields = {
  ...summaryFields,
  uploaderId: true, // to work out isOwner; not returned
  lecturer: true,
  status: true,
  files: {
    select: { id: true, url: true, thumbUrl: true, mimeType: true, order: true },
    orderBy: { order: 'asc' },
  },
};

const SORTS = {
  newest: [{ createdAt: 'desc' }, { id: 'desc' }],
  top: [{ voteCount: 'desc' }, { viewCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
};

export const paperNotFound = () => new AppError('NOT_FOUND', 404, "We can't find that paper.");

function toPaperSummary({ course, files, _count, ...paper }) {
  const { school, code, title } = course;
  return {
    id: paper.id,
    school,
    course: { code, title },
    year: paper.year,
    semester: paper.semester,
    examType: paper.examType,
    level: paper.level,
    uploader: paper.uploader,
    fileKind: files[0].mimeType === 'application/pdf' ? 'PDF' : 'IMAGES',
    fileCount: _count.files,
    thumbUrl: files[0].thumbUrl,
    voteCount: paper.voteCount,
    viewCount: paper.viewCount,
    createdAt: paper.createdAt,
  };
}

/** Active papers at one school (FR-SRCH-01 to FR-SRCH-03). */
export async function searchPapers({ school, course, year, semester, sort = 'newest', page = 1 }) {
  // Prisma leaves out the filters that are undefined.
  const where = {
    status: 'ACTIVE',
    course: { schoolId: await findSchoolId(school), code: course },
    year,
    semester,
  };
  const [papers, total] = await Promise.all([
    prisma.paper.findMany({
      where,
      select: summaryFields,
      orderBy: SORTS[sort],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.paper.count({ where }),
  ]);
  return { items: papers.map(toPaperSummary), page, pageSize: PAGE_SIZE, total };
}

async function getViewerBlock(paper, user) {
  const key = { userId: user.id, paperId: paper.id };
  const [votes, reports] = await Promise.all([
    prisma.vote.count({ where: key }),
    prisma.report.count({ where: key }),
  ]);
  return { hasVoted: votes > 0, hasReported: reports > 0, isOwner: paper.uploaderId === user.id };
}

/** One paper. `user` is req.user, or null for a guest. Hidden papers: FR-PAP-03. */
export async function getPaper(id, user) {
  const paper = await prisma.paper.findUnique({ where: { id }, select: detailFields });
  const canSeeHidden = user && (user.role === 'ADMIN' || user.id === paper?.uploaderId);
  if (!paper || (paper.status === 'HIDDEN' && !canSeeHidden)) throw paperNotFound();
  return {
    ...toPaperSummary(paper),
    lecturer: paper.lecturer,
    status: paper.status,
    files: paper.files,
    viewer: user ? await getViewerBlock(paper, user) : null,
  };
}
