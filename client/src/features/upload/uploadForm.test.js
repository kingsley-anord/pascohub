import { expect, it } from 'vitest';

import { SEMESTER_LABELS, SEMESTER_OPTIONS } from '@/lib/labels';

import { checkFiles, getAcceptedTypes } from './checkFiles';
import { readDraft, saveDraft } from './draft';
import { describeProblems, EMPTY_FORM, LEVEL_OPTIONS, toFormData, uploadSchema } from './uploadForm';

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
  const known = { ...GOOD, course: { id: 1, code: 'CSM281', title: 'NETWORKS' }, courseTitle: 'Networks' };
  expect(toFormData(known).get('courseTitle')).toBe('NETWORKS'); // as it is stored, not as it is shown
});

it('offers only the 1st and 2nd semester, but can still name a 3rd (D-040)', () => {
  expect(SEMESTER_OPTIONS).toEqual([['FIRST', '1st semester'], ['SECOND', '2nd semester']]);
  expect(problemsOf({ ...GOOD, semester: 'THIRD' })).toEqual({ semester: 'Pick a semester.' });
  expect(SEMESTER_LABELS.THIRD).toBe('3rd semester');
});

it('has levels 100 to 400, all four exam types and no lecturer', () => {
  expect(LEVEL_OPTIONS.map(([value]) => value)).toEqual(['100', '200', '300', '400']);
  for (const examType of ['MIDSEM', 'END_OF_SEM', 'RESIT', 'OTHER']) {
    expect(uploadSchema.safeParse({ ...GOOD, examType }).success).toBe(true);
  }
  expect(EMPTY_FORM).not.toHaveProperty('lecturer');
});

it('knows HEIC and PDF files by name when the phone gives no type', () => {
  expect(checkFiles([new File(['x'], 'IMG_1.HEIC')]).code).toBe('HEIC_NOT_SUPPORTED');
  expect(checkFiles([photo, new File(['x'], 'paper.pdf')]).code).toBe('MIXED_FILES');
  expect(checkFiles([new File(['x'], 'photo')])).toBeNull();
});

it('says next to the button what to check, in the order of the form', () => {
  expect(describeProblems({})).toBeNull();
  expect(describeProblems({ files: { message: 'x' }, school: { message: 'x' } })).toBe(
    'Not uploaded yet. Please check: School, Photos or PDF.',
  );
  expect(describeProblems({ year: { message: 'Pick a year.' } })).toBe('Not uploaded yet. Pick a year.');
  expect(describeProblems({ root: { message: "You're offline." } })).toBe("You're offline.");
  for (const name of Object.keys(EMPTY_FORM)) expect(describeProblems({ [name]: { message: 'x' } })).not.toBeNull();
});

it('offers HEIC everywhere but on iPhones and iPads, which convert it themselves', () => {
  const android = { userAgent: 'Mozilla/5.0 (Linux; Android 14)', maxTouchPoints: 5 };
  const iPhone = { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X)', maxTouchPoints: 5 };
  const iPad = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)', maxTouchPoints: 5 };
  expect(getAcceptedTypes(android)).toContain('.heic');
  expect(getAcceptedTypes(iPhone)).not.toContain('.heic');
  expect(getAcceptedTypes(iPad)).not.toContain('.heic');
});

it('keeps a draft for the person who wrote it only', () => {
  saveDraft('u1', GOOD);
  expect(readDraft('u1')).toBe(GOOD);
  expect(readDraft('u2')).toBeNull();
});
