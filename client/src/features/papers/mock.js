import { ApiError } from '@/lib/ApiError';
import { respond } from '@/mocks/respond';
import { db, findPaper, requireViewer, toPaperDetail, validationError } from '@/mocks/store';

const REPORTS_TO_HIDE = 3;
const REPORT_REASONS = ['WRONG_DETAILS', 'UNREADABLE', 'NOT_A_PAST_QUESTION', 'PERSONAL_DATA', 'OFFENSIVE', 'OTHER'];

function refuseOwner(paper, viewer, message) {
  if (paper.uploaderId === viewer.id) throw new ApiError('OWN_PAPER', message, { status: 403 });
}

export function getPaper(id) {
  return respond(() => ({ paper: toPaperDetail(findPaper(id)) }));
}

export function recordView(id) {
  return respond(() => {
    const viewer = requireViewer();
    const paper = findPaper(id);
    const key = `${viewer.id}:${new Date().toISOString().slice(0, 10)}`;
    const counted = paper.uploaderId !== viewer.id && !paper.viewKeys.includes(key);
    if (counted) {
      paper.viewKeys.push(key);
      paper.viewCount += 1;
    }
    return { counted, viewCount: paper.viewCount };
  });
}

export function toggleVote(id) {
  return respond(() => {
    const viewer = requireViewer();
    const paper = findPaper(id);
    refuseOwner(paper, viewer, "You can't upvote your own paper.");
    const voted = !paper.voterIds.includes(viewer.id);
    paper.voterIds = voted
      ? [...paper.voterIds, viewer.id]
      : paper.voterIds.filter((voterId) => voterId !== viewer.id);
    paper.voteCount += voted ? 1 : -1;
    return { voted, voteCount: paper.voteCount };
  });
}

export function reportPaper(id, { reason }) {
  return respond(() => {
    const viewer = requireViewer();
    const paper = findPaper(id);
    refuseOwner(paper, viewer, "You can't report your own paper.");
    if (!REPORT_REASONS.includes(reason)) throw validationError({ reason: 'Pick a reason.' });
    if (paper.reporterIds.includes(viewer.id)) {
      throw new ApiError('ALREADY_REPORTED', 'You already reported this paper.', { status: 409 });
    }
    paper.reporterIds.push(viewer.id);
    paper.reportCount += 1;
    const hidden = paper.reportCount >= REPORTS_TO_HIDE;
    if (hidden) paper.status = 'HIDDEN';
    return { reported: true, hidden };
  });
}

export function deletePaper(id) {
  return respond(() => {
    const viewer = requireViewer();
    const paper = findPaper(id);
    if (paper.uploaderId !== viewer.id && viewer.role !== 'ADMIN') {
      throw new ApiError('FORBIDDEN', 'You can only delete your own papers.', { status: 403 });
    }
    db.papers = db.papers.filter((row) => row !== paper);
    return null;
  });
}
