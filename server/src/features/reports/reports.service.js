import { AppError } from '../../lib/AppError.js';
import { prisma } from '../../lib/prisma.js';
import { changePaper, paperNotFound } from '../papers/papers.service.js';
import { takeStarsOff } from '../stars/starRules.js';

const REPORTS_TO_HIDE = 3;

/** One report per person and paper. The 3rd hides the paper and takes its stars off (FR-REP-01, FR-REP-02). */
export async function reportPaper(id, user, { reason, note }) {
  const paper = await prisma.paper.findUnique({ where: { id }, select: { uploaderId: true, status: true } });
  if (!paper) throw paperNotFound();
  if (paper.uploaderId === user.id) throw new AppError('OWN_PAPER', 403, "You can't report your own paper.");
  if (paper.status === 'HIDDEN') throw paperNotFound();

  return changePaper(id, async (tx) => {
    const { count } = await tx.report.createMany({
      data: [{ paperId: id, userId: user.id, reason, note: note || null }],
      skipDuplicates: true,
    });
    if (count === 0) throw new AppError('ALREADY_REPORTED', 409, 'You already reported this paper.');

    const reported = await tx.paper.update({
      where: { id, status: 'ACTIVE' },
      data: { reportCount: { increment: 1 } },
      select: { uploaderId: true, reportCount: true, viewCount: true, voteCount: true },
    });
    const hidden = reported.reportCount >= REPORTS_TO_HIDE;
    if (hidden) {
      await tx.paper.update({ where: { id }, data: { status: 'HIDDEN' }, select: { id: true } });
      await takeStarsOff(tx, reported);
    }
    return { reported: true, hidden };
  });
}
