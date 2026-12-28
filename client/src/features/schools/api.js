import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

let schoolsRequest = null;

/** All schools, sorted by name. Loaded once and shared by every picker (FR-SCH-05). */
export function getSchools() {
  schoolsRequest ??= loadSchools();
  return schoolsRequest;
}

async function loadSchools() {
  try {
    const result = await (config.useMocks ? mock.getSchools() : http.get('/schools'));
    if (result.items.length === 0) schoolsRequest = null;
    return result;
  } catch (error) {
    schoolsRequest = null; // so "Try again" asks again
    throw error;
  }
}

/** At most 20 courses at one school whose code starts with `q` or whose title contains it. */
export function getCourses(schoolSlug, q) {
  return config.useMocks
    ? mock.getCourses(schoolSlug, q)
    : http.get(`/schools/${encodeURIComponent(schoolSlug)}/courses`, { q });
}
