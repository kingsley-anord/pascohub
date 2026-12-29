import { config } from '@/lib/config';
import { http } from '@/lib/http';

import * as mock from './mock';

/**
 * `form` is a FormData with schoolId, courseCode, courseTitle, year, semester, examType,
 * level (optional), lecturer (optional) and one "files[]" entry per file. `onProgress` gets the share sent, 0 to 1.
 */
export function uploadPaper(form, options) {
  return config.useMocks ? mock.uploadPaper(form) : http.upload('/papers', form, options);
}
