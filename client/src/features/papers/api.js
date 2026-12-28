import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

const pathTo = (id) => `/papers/${encodeURIComponent(id)}`;

export function getPaper(id) {
  return config.useMocks ? mock.getPaper(id) : http.get(pathTo(id));
}

/** Signed-in viewers only. Counts once a day. */
export function recordView(id) {
  return config.useMocks ? mock.recordView(id) : http.post(`${pathTo(id)}/view`);
}

/** Upvotes, or takes the upvote back. */
export function toggleVote(id) {
  return config.useMocks ? mock.toggleVote(id) : http.post(`${pathTo(id)}/vote`);
}

/** `report`: { reason, note? } */
export function reportPaper(id, report) {
  return config.useMocks ? mock.reportPaper(id, report) : http.post(`${pathTo(id)}/report`, report);
}

export function deletePaper(id) {
  return config.useMocks ? mock.deletePaper(id) : http.delete(pathTo(id));
}
