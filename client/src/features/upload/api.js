import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

/**
 * `form` is a FormData with schoolId, courseCode, courseTitle, year, semester, examType,
 * level (optional), lecturer (optional) and one "files[]" entry per file.
 */
export function uploadPaper(form) {
  return config.useMocks ? mock.uploadPaper(form) : http.post('/papers', form);
}
