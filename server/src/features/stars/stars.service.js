import { AppError } from '../../lib/AppError.js';
import { prisma } from '../../lib/prisma.js';
import { startOfToday } from '../../lib/today.js';
import { paperNotFound } from '../papers/papers.service.js';

const STARS_PER_VIEW = 1; // D-015
const STARS_PER_VOTE = 5; // FR-STAR-04

async function findPaper(id) {
  const paper = await prisma.paper.findUnique({
    where: { id },
    select: { uploaderId: true, status: true, viewCount: true },
  });
  if (!paper) throw paperNotFound();
  return paper;
}

/** Moves the paper's count and the uploader's stars together. Returns the paper's counts. */
async function addToPaper(tx, id, counts, stars) {
  // Only while it is active: a paper hidden a moment ago has already had its stars taken off. Prisma
  // then throws P2025, which undoes the whole transaction.
  const { uploaderId, ...paper } = await tx.paper.update({
    where: { id, status: 'ACTIVE' },
    data: counts,
    select: { uploaderId: true, viewCount: true, voteCount: true },
  });
  await tx.user.update({ where: { id: uploaderId }, data: { stars }, select: { id: true } });
  return paper;
}

async function inTransaction(work) {
  try {
    return await prisma.$transaction(work);
  } catch (error) {
    if (error.code === 'P2025') throw paperNotFound();
    throw error;
  }
}

/** Counts once per viewer, paper and day, and never for the uploader (FR-STAR-01 to FR-STAR-03). */
export async function recordView(id, user) {
  const { uploaderId, status, viewCount } = await findPaper(id);
  const isOwner = uploaderId === user.id;
  if (status === 'HIDDEN') {
    // Its uploader and admins can open it, but a hidden paper earns nothing.
    if (!isOwner && user.role !== 'ADMIN') throw paperNotFound();
    return { counted: false, viewCount };
  }
  if (isOwner) return { counted: false, viewCount };

  return inTransaction(async (tx) => {
    // The database allows one row a day, so of two views at the same moment only one adds a row.
    const { count } = await tx.paperView.createMany({
      data: [{ paperId: id, userId: user.id, day: startOfToday() }],
      skipDuplicates: true,
    });
    if (count === 0) {
      const paper = await tx.paper.findUniqueOrThrow({ where: { id }, select: { viewCount: true } });
      return { counted: false, viewCount: paper.viewCount };
    }
    const paper = await addToPaper(tx, id, { viewCount: { increment: 1 } }, { increment: STARS_PER_VIEW });
    return { counted: true, viewCount: paper.viewCount };
  });
}

/** Upvotes, or takes the upvote and its stars back (FR-STAR-04, FR-STAR-05). */
export async function toggleVote(id, user) {
  const { uploaderId, status } = await findPaper(id);
  if (uploaderId === user.id) throw new AppError('OWN_PAPER', 403, "You can't upvote your own paper.");
  if (status === 'HIDDEN') throw paperNotFound();

  return inTransaction(async (tx) => {
    const vote = { userId: user.id, paperId: id };
    const removed = await tx.vote.deleteMany({ where: vote });
    if (removed.count > 0) {
      const paper = await addToPaper(tx, id, { voteCount: { decrement: 1 } }, { decrement: STARS_PER_VOTE });
      return { voted: false, voteCount: paper.voteCount };
    }
    const added = await tx.vote.createMany({ data: [vote], skipDuplicates: true });
    if (added.count === 0) {
      // A double press: the other one added this vote and its stars a moment ago.
      const paper = await tx.paper.findUniqueOrThrow({ where: { id }, select: { voteCount: true } });
      return { voted: true, voteCount: paper.voteCount };
    }
    const paper = await addToPaper(tx, id, { voteCount: { increment: 1 } }, { increment: STARS_PER_VOTE });
    return { voted: true, voteCount: paper.voteCount };
  });
}
