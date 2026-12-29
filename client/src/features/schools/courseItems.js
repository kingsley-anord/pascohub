import { isValidCourseCode, normaliseCourseCode } from '@/lib/courseCode';

const toNewCourse = (code) => ({ code, title: '', isNew: true });

/** What the list shows on Upload: the courses found, then the typed code itself when it isn't one of them. */
export function withNewCourse(courses, text) {
  const code = normaliseCourseCode(text);
  if (!isValidCourseCode(code) || courses.some((course) => course.code === code)) return courses;
  return [...courses, toNewCourse(code)];
}

/**
 * The course for a code someone typed without picking anything, or null. It needs a digit, so words from a title
 * don't become a code. If the courses haven't loaded it counts as new; the API then keeps the title it has.
 */
export function readTypedCourse(courses, text) {
  const code = normaliseCourseCode(text);
  if (!isValidCourseCode(code) || !/\d/.test(code)) return null;
  return courses.find((course) => course.code === code) ?? toNewCourse(code);
}
