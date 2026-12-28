/** `csc 201`, `CSC-201` and `CSC201` all become `CSC201` (FR-CRS-01). The client has the same rule. */
export function normaliseCourseCode(text) {
  return text.toUpperCase().replace(/[\s-]+/g, '');
}
