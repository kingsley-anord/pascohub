import * as service from './users.service.js';

export async function getProfile(req, res) {
  // Nicknames are saved lowercase (D-024), so /u/Kofi and /u/kofi are the same person.
  res.json(await service.getProfile(req.params.nickname.toLowerCase()));
}
