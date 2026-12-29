import { PaperList } from '@/components/PaperList';
import { showCourseTitle } from '@/lib/courseTitle';

/** Papers that are already in the order of their courses, under one heading for each course (FR-SRCH-05). */
export function CourseGroups({ papers }) {
  return (
    <div className="flex flex-col gap-8">
      {groupByCourse(papers).map(({ course, papers: ofCourse }) => (
        <div key={course.code} className="flex flex-col gap-3">
          <h3 className="text-lg font-semibold wrap-break-word">
            <span className="font-bold text-brand">{course.code}</span> {showCourseTitle(course.title)}
          </h3>
          <PaperList papers={ofCourse} isInCourse />
        </div>
      ))}
    </div>
  );
}

function groupByCourse(papers) {
  const groups = [];
  for (const paper of papers) {
    if (groups.at(-1)?.course.code !== paper.course.code) groups.push({ course: paper.course, papers: [] });
    groups.at(-1).papers.push(paper);
  }
  return groups;
}
