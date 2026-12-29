import { normaliseCourseCode } from '@/lib/courseCode';
import { respond } from '@/mocks/respond';
import { db, findSchool, toPaperSummary } from '@/mocks/store';

const PAGE_SIZE = 20;

const codeOf = ({ courseId }) => db.courses.find((row) => row.id === courseId).code;
const byNewest = (a, b) => b.createdAt.localeCompare(a.createdAt);
const byCourse = (a, b) =>
  codeOf(a).localeCompare(codeOf(b)) || b.year - a.year || b.semester.localeCompare(a.semester) || byNewest(a, b);
const byTop = (a, b) => b.voteCount - a.voteCount || b.viewCount - a.viewCount;

export function searchPapers({ school, course, year, semester, sort = 'newest', page = 1 }) {
  return respond(
    () => {
      const schoolId = school && findSchool(school).id;
      const code = course && normaliseCourseCode(course);
      const courseIds = db.courses
        .filter((row) => (!schoolId || row.schoolId === schoolId) && (!code || row.code === code))
        .map((row) => row.id);
      const matches = db.papers
        .filter((paper) => paper.status === 'ACTIVE' && courseIds.includes(paper.courseId))
        .filter((paper) => !year || paper.year === Number(year))
        .filter((paper) => !semester || paper.semester === semester)
        .toSorted(sort === 'top' ? byTop : schoolId ? byCourse : byNewest);
      const start = (Number(page) - 1) * PAGE_SIZE;
      return {
        items: matches.slice(start, start + PAGE_SIZE).map(toPaperSummary),
        page: Number(page),
        pageSize: PAGE_SIZE,
        total: matches.length,
      };
    },
    { items: [], page: 1, pageSize: PAGE_SIZE, total: 0 },
  );
}
