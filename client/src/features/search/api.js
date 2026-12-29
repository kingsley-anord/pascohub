import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

/** `filters`: school (slug; without one, every school), course, year, semester, sort (newest or top), page.
 * With a school, `newest` gives its papers course by course (FR-SRCH-05). */
export function searchPapers(filters) {
  return config.useMocks ? mock.searchPapers(filters) : http.get('/papers', filters);
}
