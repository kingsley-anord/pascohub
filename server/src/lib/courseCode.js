/** `csc 201`, `CSC-201` and `CSC201` all become `CSC201` (FR-CRS-01). The client has the same rule. */
export function normaliseCourseCode(text) {
  // Phones can turn a dash into a longer one, hence the range.
  return text.toUpperCase().replace(/[\s\-\u2010-\u2015]+/g, '');
}

/** 4 to 12 letters and digits (FR-CRS-05). Expects a normalised code. */
export function isValidCourseCode(code) {
  return /^[A-Z0-9]{4,12}$/.test(code);
}
