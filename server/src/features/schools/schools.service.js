import { AppError } from '../../lib/AppError.js';
import { normaliseCourseCode } from '../../lib/courseCode.js';
import { prisma } from '../../lib/prisma.js';

const MAX_COURSES = 20;

export function getSchools() {
  return prisma.school.findMany({
    select: { id: true, name: true, shortName: true, aliases: true, slug: true },
    orderBy: { name: 'asc' },
  });
}

/** Courses at one school whose code starts with `q` or whose title contains it (FR-CRS-04). */
export async function getCourses(slug, q) {
  const school = await prisma.school.findUnique({ where: { slug }, select: { id: true } });
  if (!school) throw new AppError('NOT_FOUND', 404, "We can't find that school.");

  return prisma.course.findMany({
    where: {
      schoolId: school.id,
      OR: [
        { code: { startsWith: normaliseCourseCode(q) } },
        { title: { contains: q, mode: 'insensitive' } },
      ],
    },
    select: { id: true, code: true, title: true },
    orderBy: { code: 'asc' },
    take: MAX_COURSES,
  });
}
