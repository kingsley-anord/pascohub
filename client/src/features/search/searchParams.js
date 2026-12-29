import { isValidCourseCode, normaliseCourseCode } from '@/lib/courseCode';
import { SEMESTER_OPTIONS } from '@/lib/labels';

const FIRST_YEAR = 2000;
const MAX_PAGE = 100_000; // the API's own limit

/** This year first. */
export function getYears() {
  const thisYear = new Date().getFullYear();
  return Array.from({ length: thisYear - FIRST_YEAR + 1 }, (_, index) => String(thisYear - index));
}

/**
 * The filters in a page address, as searchPapers() takes them. Links can be typed or cut short, so a value
 * that can't be picked counts as not set.
 */
export function readFilters(params) {
  const read = (name) => params.get(name)?.trim() ?? '';
  const course = normaliseCourseCode(read('course'));
  const page = Number(read('page'));
  return {
    school: read('school'),
    course: isValidCourseCode(course) ? course : '',
    year: getYears().includes(read('year')) ? read('year') : '',
    semester: SEMESTER_OPTIONS.some(([value]) => value === read('semester')) ? read('semester') : '',
    sort: read('sort') === 'top' ? 'top' : 'newest',
    page: Number.isInteger(page) && page >= 1 && page <= MAX_PAGE ? page : 1,
  };
}

/** The other way round. Leaves out what is empty or the default, so links stay short. */
export function writeFilters({ sort, page, ...filters }) {
  const params = new URLSearchParams(Object.entries(filters).filter(([, value]) => value));
  if (sort === 'top') params.set('sort', sort);
  if (page > 1) params.set('page', page);
  return params;
}
