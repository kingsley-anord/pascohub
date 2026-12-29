import { randomUUID } from 'node:crypto';

import { AppError } from '../../lib/AppError.js';
import { deleteFiles, toStorageKey, uploadFile } from '../../lib/cloudinary.js';
import { prisma } from '../../lib/prisma.js';
import { startOfToday } from '../../lib/today.js';
import { getPaper } from '../papers/papers.service.js';
import { processImage } from './images.js';

const MAX_PAPERS_A_DAY = 20;

/** 20 papers a day (FR-UPL-09), counted in the database, so a restart of the server doesn't reset it. */
export async function refuseOverLimit(userId, db = prisma) {
  const user = await db.user.findUnique({
    where: { id: userId },
    select: { _count: { select: { papers: { where: { createdAt: { gte: startOfToday() } } } } } },
  });
  if (!user) throw new AppError('UNAUTHENTICATED', 401, 'Log in to continue.');
  if (user._count.papers >= MAX_PAPERS_A_DAY) {
    throw new AppError('RATE_LIMITED', 429, `You can upload ${MAX_PAPERS_A_DAY} papers a day. Try again tomorrow.`);
  }
}

async function checkSchool(id) {
  const school = await prisma.school.findUnique({ where: { id }, select: { id: true } });
  if (school) return;
  const message = 'Pick a school from the list.';
  throw new AppError('VALIDATION_ERROR', 400, message, { schoolId: message });
}

/** What to store for each file. Photos are processed one at a time to keep memory use low. */
async function prepareFiles(files) {
  const prepared = [];
  for (const { buffer, mimetype } of files) {
    const name = randomUUID();
    if (mimetype === 'application/pdf') {
      prepared.push({ name, page: buffer, mimeType: mimetype });
    } else {
      prepared.push({ name, ...(await processImage(buffer)), mimeType: 'image/webp' });
    }
  }
  return prepared;
}

// A thumbnail's key is always its page's key plus "_thumb", so deleting a paper (B-11) can find it.
const toThumbName = (name) => `${name}_thumb`;

const toStorageKeys = ({ name, thumb }) =>
  thumb ? [toStorageKey(name), toStorageKey(toThumbName(name))] : [toStorageKey(name)];

async function storeFile({ name, page, thumb, mimeType }, index) {
  // Both finish, even when one fails, so nothing arrives after the clean-up.
  const uploads = await Promise.allSettled([uploadFile(page, name), thumb && uploadFile(thumb, toThumbName(name))]);
  const failed = uploads.find(({ status }) => status === 'rejected');
  if (failed) throw failed.reason;
  const [{ url, storageKey }, thumbFile] = uploads.map(({ value }) => value);
  return { url, thumbUrl: thumbFile?.url, storageKey, mimeType, sizeBytes: page.length, order: index + 1 };
}

async function storeFiles(prepared) {
  const stored = await Promise.allSettled(prepared.map(storeFile));
  const failed = stored.find(({ status }) => status === 'rejected');
  if (failed?.reason.isBadFile) {
    throw new AppError('UNSUPPORTED_FILE_TYPE', 415, "We can't open that file. Check it opens for you, then try again.");
  }
  if (failed) throw failed.reason;
  return stored.map(({ value }) => value);
}

function savePaper(userId, { schoolId, courseCode, courseTitle, ...details }, files) {
  return prisma.$transaction(async (tx) => {
    // One upload per person at a time from here, so several sent together can't pass the daily limit.
    await tx.$queryRaw`SELECT id FROM "User" WHERE id = ${userId} FOR NO KEY UPDATE`;
    await refuseOverLimit(userId, tx);

    // The first upload under a code creates the course; later ones keep its title (FR-CRS-03).
    await tx.course.createMany({
      data: [{ schoolId, code: courseCode, title: courseTitle }],
      skipDuplicates: true,
    });
    const { id: courseId } = await tx.course.findUniqueOrThrow({
      where: { schoolId_code: { schoolId, code: courseCode } },
      select: { id: true },
    });
    return tx.paper.create({
      data: { ...details, courseId, uploaderId: userId, files: { create: files } },
      select: { id: true },
    });
  });
}

/** Files first, then one transaction. If either fails, the uploaded files are deleted (FR-UPL-10). */
export async function createPaper(user, details, files) {
  await checkSchool(details.schoolId);
  const prepared = await prepareFiles(files);
  let paper;
  try {
    paper = await savePaper(user.id, details, await storeFiles(prepared));
  } catch (error) {
    // The person gets the first error; one from cleaning up is only logged.
    await deleteFiles(prepared.flatMap(toStorageKeys)).catch(console.error);
    throw error;
  }
  return getPaper(paper.id, user);
}
