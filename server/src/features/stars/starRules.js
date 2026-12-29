export const STARS_PER_VIEW = 1; // D-015
export const STARS_PER_VOTE = 5; // FR-STAR-04

/** Takes everything a paper earned off its uploader, when it is hidden or deleted (FR-STAR-06, D-027). */
export async function takeStarsOff(tx, { uploaderId, viewCount, voteCount }) {
  const earned = viewCount * STARS_PER_VIEW + voteCount * STARS_PER_VOTE;
  await tx.user.update({ where: { id: uploaderId }, data: { stars: { decrement: earned } }, select: { id: true } });
}
