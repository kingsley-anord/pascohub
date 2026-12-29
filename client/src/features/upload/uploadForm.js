import { z } from 'zod';

import { EXAM_TYPE_LABELS, SEMESTER_LABELS } from '@/lib/labels';

import { checkFiles } from './checkFiles';

const FIRST_YEAR = 2000;

const toOptions = (numbers) => numbers.map((number) => [String(number), String(number)]);

/** This year first. */
export function getYearOptions() {
  const thisYear = new Date().getFullYear();
  return toOptions(Array.from({ length: thisYear - FIRST_YEAR + 1 }, (_, index) => thisYear - index));
}

export const LEVEL_OPTIONS = toOptions([100, 200, 300, 400, 500, 600, 700, 800, 900]);

export const EMPTY_FORM = {
  school: null,
  course: null,
  courseTitle: '',
  year: '',
  semester: '',
  examType: '',
  level: '',
  lecturer: '',
  files: [],
  canShare: false,
};

export const uploadSchema = z
  .object({
    school: z.any().refine(Boolean, 'Pick a school from the list.'),
    course: z.any().refine(Boolean, 'Pick a course from the list, or type its full code to add it.'),
    courseTitle: z.string().trim().max(150, 'Use at most 150 letters.'),
    year: z.string().min(1, 'Pick a year.'),
    semester: z.enum(Object.keys(SEMESTER_LABELS), 'Pick a semester.'),
    examType: z.enum(Object.keys(EXAM_TYPE_LABELS), 'Pick an exam type.'),
    level: z.string(),
    lecturer: z.string().trim().max(100, 'Use at most 100 letters.'),
    files: z.array(z.any()).superRefine((files, context) => {
      const problem = checkFiles(files);
      if (problem) context.addIssue({ code: 'custom', message: problem.message });
    }),
    // FR-UPL-12
    canShare: z.literal(true, 'Tick the box to confirm you can share this paper.'),
  })
  .refine(({ course, courseTitle }) => !course?.isNew || courseTitle !== '', {
    path: ['courseTitle'],
    message: 'Enter the course title.',
    when: () => true, // also while other fields are wrong, so every message shows at once
  });

/** The multipart form the API expects (docs/04-data-contract.md, POST /papers). */
export function toFormData({ school, course, courseTitle, year, semester, examType, level, lecturer, files }) {
  const form = new FormData();
  form.set('schoolId', school.id);
  form.set('courseCode', course.code);
  form.set('courseTitle', course.isNew ? courseTitle : course.title);
  form.set('year', year);
  form.set('semester', semester);
  form.set('examType', examType);
  if (level) form.set('level', level);
  if (lecturer) form.set('lecturer', lecturer);
  files.forEach((file) => form.append('files[]', file));
  return form;
}

/** Our field for each API field or error code that has another name. */
export const API_NAMES = {
  schoolId: 'school',
  courseCode: 'course',
  NO_FILES: 'files',
  TOO_MANY_FILES: 'files',
  MIXED_FILES: 'files',
  FILE_TOO_LARGE: 'files',
  HEIC_NOT_SUPPORTED: 'files',
  UNSUPPORTED_FILE_TYPE: 'files',
};
