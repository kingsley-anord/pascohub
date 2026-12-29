import { AppError } from '../../lib/AppError.js';
import { prisma } from '../../lib/prisma.js';
import { getPapersBy } from '../papers/papers.service.js';

const MAX_PAPERS = 50;

/** A public profile: never the email (FR-PROF-01, FR-SYS-02). */
export async function getProfile(nickname) {
  const user = await prisma.user.findUnique({
    where: { nickname },
    select: { id: true, nickname: true, stars: true, createdAt: true },
  });
  if (!user) throw new AppError('NOT_FOUND', 404, "We can't find that person.");
  return {
    user: { nickname: user.nickname, stars: user.stars, joinedAt: user.createdAt },
    papers: await getPapersBy(user.id, MAX_PAPERS),
  };
}
