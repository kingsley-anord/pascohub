/** Midnight at the start of today, UTC, which is also Ghana time (FR-STAR-01). */
export function startOfToday() {
  return new Date(new Date().setUTCHours(0, 0, 0, 0));
}
