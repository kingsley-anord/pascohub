import { ApiError } from '@/lib/ApiError';
import { isValidCourseCode, normaliseCourseCode } from '@/lib/courseCode';
import { respond } from '@/mocks/respond';
import { db, nextId, requireViewer, toPaperDetail, validationError } from '@/mocks/store';

const MAX_FILES = 10;
const MAX_BYTES = 10 * 1024 * 1024;
const PDF = 'application/pdf';
const ALLOWED_TYPES = ['image/jpeg', 'image/png', 'image/webp', PDF];

function checkFiles(files) {
  const fail = (code, status, message) => {
    throw new ApiError(code, message, { status });
  };
  const pdfCount = files.filter((file) => file.type === PDF).length;

  if (files.length === 0) fail('NO_FILES', 400, 'Add at least one photo or a PDF.');
  if (files.length > MAX_FILES) fail('TOO_MANY_FILES', 400, `Add at most ${MAX_FILES} photos.`);
  if (files.some((file) => file.size > MAX_BYTES)) {
    fail('FILE_TOO_LARGE', 413, 'Each file can be at most 10 MB.');
  }
  if (files.some((file) => /\.hei[cf]$/i.test(file.name))) {
    fail(
      'HEIC_NOT_SUPPORTED',
      415,
      'iPhone HEIC photos are not supported. In Settings, Camera, Formats, pick Most Compatible.',
    );
  }
  if (files.some((file) => !ALLOWED_TYPES.includes(file.type))) {
    fail('UNSUPPORTED_FILE_TYPE', 415, 'Use JPEG, PNG, WebP or PDF files.');
  }
  if (pdfCount > 0 && files.length > 1) {
    fail('MIXED_FILES', 400, 'Send either photos or one PDF, not both.');
  }
}

function checkFields({ school, code, title, year, semester, examType, level }) {
  const fields = {};
  const thisYear = new Date().getFullYear();
  if (!school) fields.schoolId = 'Pick a school from the list.';
  if (!isValidCourseCode(code)) fields.courseCode = 'Use 4 to 12 letters and digits, like CSC201.';
  if (!title) fields.courseTitle = 'Enter the course title.';
  if (!Number.isInteger(year) || year < 2000 || year > thisYear) {
    fields.year = `Year must be between 2000 and ${thisYear}.`;
  }
  if (!semester) fields.semester = 'Pick a semester.';
  if (!examType) fields.examType = 'Pick an exam type.';
  if (level !== null && (level % 100 !== 0 || level < 100 || level > 900)) {
    fields.level = 'Level must be 100, 200 and so on, up to 900.';
  }
  if (Object.keys(fields).length > 0) throw validationError(fields);
}

function findOrCreateCourse(school, code, title) {
  const existing = db.courses.find((row) => row.schoolId === school.id && row.code === code);
  if (existing) return existing;
  const course = { id: Math.max(...db.courses.map((row) => row.id)) + 1, schoolId: school.id, code, title };
  db.courses.push(course);
  return course;
}

export function uploadPaper(form) {
  return respond(() => {
    const viewer = requireViewer();
    const read = (name) => (form.get(name) ?? '').trim();
    const files = form.getAll('files[]');
    const details = {
      school: db.schools.find((row) => row.id === Number(read('schoolId'))),
      code: normaliseCourseCode(read('courseCode')),
      title: read('courseTitle'),
      year: Number(read('year')),
      semester: read('semester'),
      examType: read('examType'),
      level: read('level') ? Number(read('level')) : null,
    };
    checkFiles(files);
    checkFields(details);

    const id = nextId('p');
    const isPdf = files[0].type === PDF;
    const paper = {
      id,
      courseId: findOrCreateCourse(details.school, details.code, details.title).id,
      uploaderId: viewer.id,
      year: details.year,
      semester: details.semester,
      examType: details.examType,
      level: details.level,
      lecturer: read('lecturer') || null,
      status: 'ACTIVE',
      viewCount: 0,
      voteCount: 0,
      reportCount: 0,
      createdAt: new Date().toISOString(),
      fileKind: isPdf ? 'PDF' : 'IMAGES',
      files: files.map((file, index) => {
        const url = URL.createObjectURL(file);
        return {
          id: `${id}-f${index + 1}`,
          url,
          thumbUrl: isPdf ? null : url,
          mimeType: isPdf ? PDF : 'image/webp',
          order: index + 1,
        };
      }),
      voterIds: [],
      viewKeys: [],
      reporterIds: [],
    };
    db.papers.push(paper);
    return { paper: toPaperDetail(paper) };
  });
}
