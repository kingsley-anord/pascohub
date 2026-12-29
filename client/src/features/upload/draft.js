// What someone filled in on Upload, kept while the app is open: opening another page, or having to log in again,
// loses nothing. Only in memory, because files can't be saved in the browser's storage.
let draft = null;

export function saveDraft(userId, values) {
  draft = { userId, values };
}

/** Only for the person who wrote it: phones are shared. */
export function readDraft(userId) {
  return draft?.userId === userId ? draft.values : null;
}
