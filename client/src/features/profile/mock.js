import { respond } from '@/mocks/respond';
import { db, notFound, toPaperSummary, toPublicUser } from '@/mocks/store';

const MAX_PAPERS = 50;

export function getProfile(nickname) {
  return respond(
    () => {
      const user = db.users.find((row) => row.nickname === nickname);
      if (!user) throw notFound('person');
      const papers = db.papers
        .filter((paper) => paper.uploaderId === user.id && paper.status === 'ACTIVE')
        .toSorted((a, b) => b.createdAt.localeCompare(a.createdAt))
        .slice(0, MAX_PAPERS)
        .map(toPaperSummary);
      return { user: toPublicUser(user), papers };
    },
    { user: { nickname, stars: 0, joinedAt: '2026-01-10T09:00:00.000Z' }, papers: [] },
  );
}
