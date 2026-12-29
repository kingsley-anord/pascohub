import { ApiError } from '@/lib/ApiError';
import { isValidCourseCode, normaliseCourseCode } from '@/lib/courseCode';
import { respond } from '@/mocks/respond';
import { db, nextId, requireViewer, toPaperDetail, validationError } from '@/mocks/store';

import { checkFiles, isPdf } from './checkFiles';

const PAPERS_A_DAY = 20;

function refuseOverLimit({ id }) {
  const today = new Date().toISOString().slice(0, 10);
  const papers = db.papers.filter((paper) => paper.uploaderId === id && paper.createdAt.startsWith(today));
  if (papers.length < PAPERS_A_DAY) return;
  throw new ApiError('RATE_LIMITED', `You can upload ${PAPERS_A_DAY} papers a day. Try again tomorrow.`, {
    status: 429,
  });
}

function checkFields({ school, code, title, year, semester, examType, level, lecturer }) {
  const fields = {};
  const thisYear = new Date().getFullYear();
  if (!school) fields.schoolId = 'Pick a school from the list.';
  if (!isValidCourseCode(code)) fields.courseCode = 'Use 4 to 12 letters and digits, like CSC201.';
  if (!title) fields.courseTitle = 'Enter the course title.';
  if (title.length > 150) fields.courseTitle = 'Use at most 150 letters.';
  if (!Number.isInteger(year) || year < 2000 || year > thisYear) {
    fields.year = `Year must be between 2000 and ${thisYear}.`;
  }
  if (!semester) fields.semester = 'Pick a semester.';
  if (!examType) fields.examType = 'Pick an exam type.';
  if (level !== null && (level % 100 !== 0 || level < 100 || level > 900)) {
    fields.level = 'Level must be 100, 200 and so on, up to 900.';
  }
  if (lecturer.length > 100) fields.lecturer = 'Use at most 100 letters.';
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
      lecturer: read('lecturer'),
    };
    refuseOverLimit(viewer);
    const problem = checkFiles(files);
    if (problem) throw new ApiError(problem.code, problem.message, { status: problem.status });
    checkFields(details);

    const id = nextId('p');
    const hasPdf = isPdf(files[0]);
    const paper = {
      id,
      courseId: findOrCreateCourse(details.school, details.code, details.title).id,
      uploaderId: viewer.id,
      year: details.year,
      semester: details.semester,
      examType: details.examType,
      level: details.level,
      lecturer: details.lecturer || null,
      status: 'ACTIVE',
      viewCount: 0,
      voteCount: 0,
      reportCount: 0,
      createdAt: new Date().toISOString(),
      fileKind: hasPdf ? 'PDF' : 'IMAGES',
      files: files.map((file, index) => {
        const url = URL.createObjectURL(file);
        return {
          id: `${id}-f${index + 1}`,
          url,
          thumbUrl: hasPdf ? null : url,
          mimeType: hasPdf ? 'application/pdf' : 'image/webp',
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
