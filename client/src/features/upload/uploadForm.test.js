import { expect, it } from 'vitest';

import { checkFiles } from './checkFiles';
import { EMPTY_FORM, toFormData, uploadSchema } from './uploadForm';

const photo = new File(['x'], 'page.jpg', { type: 'image/jpeg' });
const GOOD = {
  ...EMPTY_FORM,
  school: { id: 6, slug: 'a' },
  course: { code: 'CSM399', title: '', isNew: true },
  courseTitle: ' Project Work ',
  year: '2025',
  semester: 'FIRST',
  examType: 'RESIT',
  files: [photo],
  canShare: true,
};
const problemsOf = (values) =>
  Object.fromEntries(uploadSchema.safeParse(values).error.issues.map(({ path, message }) => [path[0], message]));

it('needs the permission tick box (FR-UPL-12)', () => {
  expect(uploadSchema.safeParse(GOOD).success).toBe(true);
  expect(problemsOf({ ...GOOD, canShare: false })).toEqual({
    canShare: 'Tick the box to confirm you can share this paper.',
  });
});

it('names every missing field at once, and the title only for a new course', () => {
  expect(Object.keys(problemsOf(EMPTY_FORM)).toSorted()).toEqual(
    ['canShare', 'course', 'examType', 'files', 'school', 'semester', 'year'],
  );
  expect(Object.keys(problemsOf({ ...EMPTY_FORM, course: GOOD.course }))).toContain('courseTitle');
});

it('sends what the API expects, and leaves empty optional fields out', () => {
  const form = toFormData(uploadSchema.parse(GOOD));
  expect([...form.keys()]).toEqual(
    ['schoolId', 'courseCode', 'courseTitle', 'year', 'semester', 'examType', 'files[]'],
  );
  expect([form.get('schoolId'), form.get('courseTitle')]).toEqual(['6', 'Project Work']);
  const known = { ...GOOD, course: { id: 1, code: 'CSM281', title: 'Networks' }, courseTitle: 'typed before' };
  expect(toFormData(known).get('courseTitle')).toBe('Networks');
});

it('knows HEIC and PDF files by name when the phone gives no type', () => {
  expect(checkFiles([new File(['x'], 'IMG_1.HEIC')]).code).toBe('HEIC_NOT_SUPPORTED');
  expect(checkFiles([photo, new File(['x'], 'paper.pdf')]).code).toBe('MIXED_FILES');
  expect(checkFiles([new File(['x'], 'photo')])).toBeNull();
});
