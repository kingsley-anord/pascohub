import * as service from './leaderboard.service.js';

export async function getLeaderboard(req, res) {
  res.json({ items: await service.getLeaderboard() });
}
