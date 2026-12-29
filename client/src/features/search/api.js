import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

/** `filters`: school (slug; without one, every school), course, year, semester, sort (newest or top), page. */
export function searchPapers(filters) {
  return config.useMocks ? mock.searchPapers(filters) : http.get('/papers', filters);
}
