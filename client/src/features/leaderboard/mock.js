import { respond } from '@/mocks/respond';
import { countStars, db } from '@/mocks/store';

const TOP = 50;

export function getLeaderboard() {
  return respond(() => {
    const items = db.users
      .map((user) => ({ nickname: user.nickname, stars: countStars(user) }))
      .filter((row) => row.stars > 0)
      .toSorted((a, b) => b.stars - a.stars)
      .slice(0, TOP)
      .map((row, index, rows) => ({ rank: rows.findIndex(({ stars }) => stars === row.stars) + 1, ...row }));
    return { items };
  }, { items: [] });
}
