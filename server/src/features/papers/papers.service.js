import { AppError } from '../../lib/AppError.js';
import { deleteFiles, toFileKeys, toPdfThumbUrl } from '../../lib/cloudinary.js';
import { prisma } from '../../lib/prisma.js';
import { findSchoolId } from '../schools/schools.service.js';
import { takeStarsOff } from '../stars/starRules.js';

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
  files: { select: { url: true, thumbUrl: true, mimeType: true }, orderBy: { order: 'asc' }, take: 1 },
  _count: { select: { files: true } },
};

const detailFields = {
  ...summaryFields,
  uploaderId: true, // to work out isOwner; not returned
  status: true,
  files: {
    select: { id: true, url: true, thumbUrl: true, mimeType: true, order: true },
    orderBy: { order: 'asc' },
  },
};

const SORTS = {
  // One school's papers, course by course, so that paging never mixes courses (FR-SRCH-05). The latest semester comes first.
  byCourse: [{ course: { code: 'asc' } }, { year: 'desc' }, { semester: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
  newest: [{ createdAt: 'desc' }, { id: 'desc' }],
  top: [{ voteCount: 'desc' }, { viewCount: 'desc' }, { createdAt: 'desc' }, { id: 'desc' }],
};

const isOwnerOrAdmin = (paper, user) => user?.role === 'ADMIN' || user?.id === paper.uploaderId;

export const paperNotFound = () => new AppError('NOT_FOUND', 404, "We can't find that paper.");

/**
 * Runs `work` in one transaction that has the paper's row to itself. Views, votes, reports and deletes all
 * start here, so they wait for each other instead of clashing.
 */
export async function changePaper(id, work) {
  try {
    return await prisma.$transaction(async (tx) => {
      const rows = await tx.$queryRaw`SELECT id FROM "Paper" WHERE id = ${id} FOR UPDATE`;
      if (rows.length === 0) throw paperNotFound(); // deleted a moment ago
      return work(tx);
    });
  } catch (error) {
    if (error.code === 'P2025') throw paperNotFound(); // hidden a moment ago
    throw error;
  }
}

function toPaperSummary({ course, files, _count, ...paper }) {
  const { school, code, title } = course;
  const [firstFile] = files;
  const isPdf = firstFile.mimeType === 'application/pdf';
  return {
    id: paper.id,
    school,
    course: { code, title },
    year: paper.year,
    semester: paper.semester,
    examType: paper.examType,
    level: paper.level,
    uploader: paper.uploader,
    fileKind: isPdf ? 'PDF' : 'IMAGES',
    fileCount: _count.files,
    thumbUrl: isPdf ? toPdfThumbUrl(firstFile.url) : firstFile.thumbUrl,
    voteCount: paper.voteCount,
    viewCount: paper.viewCount,
    createdAt: paper.createdAt,
  };
}

/** Active papers at one school, or at every school when none is given (FR-SRCH-01 to FR-SRCH-05). */
export async function searchPapers({ school, course, year, semester, sort = 'newest', page = 1 }) {
  // Prisma leaves out the filters that are undefined.
  const where = {
    status: 'ACTIVE',
    course: { schoolId: school && (await findSchoolId(school)), code: course },
    year,
    semester,
  };
  const [papers, total] = await Promise.all([
    prisma.paper.findMany({
      where,
      select: summaryFields,
      orderBy: SORTS[school && sort === 'newest' ? 'byCourse' : sort],
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.paper.count({ where }),
  ]);
  return { items: papers.map(toPaperSummary), page, pageSize: PAGE_SIZE, total };
}

/** One person's active papers, newest first (FR-PROF-01). */
export async function getPapersBy(uploaderId, limit) {
  const papers = await prisma.paper.findMany({
    where: { uploaderId, status: 'ACTIVE' },
    select: summaryFields,
    orderBy: SORTS.newest,
    take: limit,
  });
  return papers.map(toPaperSummary);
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
  if (!paper || (paper.status === 'HIDDEN' && !isOwnerOrAdmin(paper, user))) throw paperNotFound();
  return {
    ...toPaperSummary(paper),
    status: paper.status,
    files: paper.files,
    viewer: user ? await getViewerBlock(paper, user) : null,
  };
}

/** Deletes a paper for its uploader or an admin, with its files and its stars (FR-PAP-04, D-027). */
export async function deletePaper(id, user) {
  const paper = await prisma.paper.findUnique({
    where: { id },
    select: { uploaderId: true, status: true, files: { select: { storageKey: true, thumbUrl: true } } },
  });
  if (!paper) throw paperNotFound();
  if (!isOwnerOrAdmin(paper, user)) {
    if (paper.status === 'HIDDEN') throw paperNotFound();
    throw new AppError('FORBIDDEN', 403, 'You can only delete your own papers.');
  }

  // Files first: if Cloudinary fails, the paper is still there and the person can try again. The other way
  // round, files nobody can find would stay online.
  await deleteFiles(paper.files.flatMap(toFileKeys));
  await changePaper(id, async (tx) => {
    // The status and counts as they are at the moment of deleting. Votes, views, reports and file rows go too.
    const deleted = await tx.paper.delete({
      where: { id },
      select: { uploaderId: true, status: true, viewCount: true, voteCount: true },
    });
    // A hidden paper's stars came off when it was hidden.
    if (deleted.status === 'ACTIVE') await takeStarsOff(tx, deleted);
  });
}
