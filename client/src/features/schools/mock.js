import { db, findSchool, toCourse } from '@/mocks/store';
import { respond } from '@/mocks/respond';

export function getSchools() {
  return respond(
    () => ({ items: db.schools.toSorted((a, b) => a.name.localeCompare(b.name)) }),
    { items: [] },
  );
}

export function getCourses(schoolSlug, q = '') {
  return respond(() => {
    const school = findSchool(schoolSlug);
    const text = q.trim().toLowerCase();
    const codeText = text.replace(/[\s-]+/g, '');
    const items = db.courses
      .filter((course) => course.schoolId === school.id)
      .filter(
        (course) =>
          course.code.toLowerCase().startsWith(codeText) || course.title.toLowerCase().includes(text),
      )
      .slice(0, 20)
      .map(toCourse);
    return { items };
  }, { items: [] });
}
