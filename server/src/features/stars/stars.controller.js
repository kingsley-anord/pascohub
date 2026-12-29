import * as service from './stars.service.js';

export async function recordView(req, res) {
  res.json(await service.recordView(req.params.id, req.user));
}

export async function toggleVote(req, res) {
  res.json(await service.toggleVote(req.params.id, req.user));
}
