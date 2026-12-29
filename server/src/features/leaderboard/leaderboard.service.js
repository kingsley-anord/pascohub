import { prisma } from '../../lib/prisma.js';

const TOP = 50;

/** The top 50 by stars, without people who have none (FR-LDR-01). People with the same stars share a rank (1, 1, 3), the older account first. */
export async function getLeaderboard() {
  const users = await prisma.user.findMany({
    where: { stars: { gt: 0 } },
    select: { nickname: true, stars: true },
    orderBy: [{ stars: 'desc' }, { createdAt: 'asc' }, { id: 'asc' }],
    take: TOP,
  });
  return users.map((user) => ({ rank: users.findIndex(({ stars }) => stars === user.stars) + 1, ...user }));
}
