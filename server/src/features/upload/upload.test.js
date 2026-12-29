import sharp from 'sharp';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { app } from '../../app.js';
import { deleteFiles, uploadFile } from '../../lib/cloudinary.js';
import { prisma } from '../../lib/prisma.js';
import { createToken } from '../../lib/token.js';
import { processImage } from './images.js';

// Stand-ins for the database and Cloudinary. The real ones are checked by hand in each PR.
vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    user: { findUnique: vi.fn() },
    school: { findUnique: vi.fn() },
    course: { createMany: vi.fn(), findUniqueOrThrow: vi.fn() },
    paper: { create: vi.fn(), findUnique: vi.fn() },
    vote: { count: vi.fn() },
    report: { count: vi.fn() },
  },
}));
vi.mock('../../lib/cloudinary.js', async (importOriginal) => ({
  ...(await importOriginal()),
  uploadFile: vi.fn(),
  deleteFiles: vi.fn(),
}));

const TEN_MB = 10 * 1024 * 1024;
const DETAILS = {
  schoolId: 7,
  courseCode: 'csc 2-01',
  courseTitle: 'Data Structures',
  year: 2024,
  semester: 'FIRST',
  examType: 'MIDSEM',
  level: '',
};
const PDF = Buffer.from('%PDF-1.4 sample');
const HEIC = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypheic\0\0\0\0mif1heic')]);

let server;
let photo;
let savedPaper;

const blank = (width, height) => sharp({ create: { width, height, channels: 3, background: '#fff' } });

async function upload({ files = [photo], changes, field = 'files[]', token = createToken({ id: 'u1', role: 'USER' }) } = {}) {
  const form = new FormData();
  for (const [name, value] of Object.entries({ ...DETAILS, ...changes })) form.set(name, value);
  for (const file of files) form.append(field, new Blob([file]), 'page.jpg');
  const response = await fetch(`http://localhost:${server.address().port}/api/papers`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}` },
    body: form,
  });
  return { status: response.status, body: await response.json() };
}

beforeAll(async () => {
  photo = await blank(20, 10).jpeg().toBuffer();
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
});

afterAll(() => server.close());

beforeEach(() => {
  vi.resetAllMocks();
  uploadFile.mockImplementation(async (buffer, name) => ({
    url: `https://files.test/${name}`,
    storageKey: `dev-test/${name}`,
  }));
  deleteFiles.mockResolvedValue();
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.user.findUnique.mockResolvedValue({ _count: { papers: 19 } });
  prisma.school.findUnique.mockResolvedValue({ id: 7 });
  prisma.course.findUniqueOrThrow.mockResolvedValue({ id: 40 });
  prisma.paper.create.mockImplementation(async ({ data }) => {
    savedPaper = data;
    return { id: 'p1' };
  });
  prisma.paper.findUnique.mockImplementation(async () => ({
    id: 'p1',
    uploaderId: 'u1',
    status: 'ACTIVE',
    course: { code: 'CSC201', title: 'Data Structures', school: { slug: 'a', name: 'A', shortName: null } },
    files: savedPaper.files.create,
    _count: { files: savedPaper.files.create.length },
  }));
  prisma.vote.count.mockResolvedValue(0);
  prisma.report.count.mockResolvedValue(0);
});

describe('photos', () => {
  it('come out upright, at most 1600 px wide, as WebP with a thumbnail and no EXIF (FR-UPL-06)', async () => {
    // Orientation 6: the camera was held sideways, so upright is 2000 x 3000.
    const sideways = await blank(3000, 2000)
      .withMetadata({ orientation: 6 })
      .withExifMerge({ IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '5/1 36/1 0/1' } })
      .jpeg()
      .toBuffer();
    expect((await sharp(sideways).metadata()).exif).toBeDefined();

    const { page, thumb } = await processImage(sideways);
    const sizes = await Promise.all([page, thumb].map((image) => sharp(image).metadata()));
    expect(sizes).toMatchObject([
      { format: 'webp', width: 1600, height: 2400 },
      { format: 'webp', width: 400, height: 600 },
    ]);
    for (const { exif, orientation } of sizes) expect([exif, orientation]).toEqual([undefined, undefined]);
  });

  it('are not enlarged, and very long screenshots fit in a WebP', async () => {
    expect(await sharp((await processImage(photo)).page).metadata()).toMatchObject({ width: 20, height: 10 });
    const long = await processImage(await blank(300, 17_000).png().toBuffer());
    expect((await sharp(long.page).metadata()).height).toBe(16_383);
  });
});

describe('POST /papers', () => {
  it('saves the paper with a tidy course code and answers 201 (FR-CRS-01)', async () => {
    const { status, body } = await upload({ files: [photo, photo] });
    expect(status).toBe(201);
    expect(body.paper).toMatchObject({ id: 'p1', fileKind: 'IMAGES', fileCount: 2, viewer: { isOwner: true } });
    expect(prisma.course.createMany).toHaveBeenCalledWith({
      data: [{ schoolId: 7, code: 'CSC201', title: 'Data Structures' }],
      skipDuplicates: true,
    });
    expect(savedPaper).toMatchObject({ uploaderId: 'u1', courseId: 40, year: 2024, level: undefined });
    expect(savedPaper.files.create.map(({ order }) => order)).toEqual([1, 2]);
    expect(savedPaper.files.create[0].thumbUrl).toMatch(/_thumb$/);
    expect(uploadFile).toHaveBeenCalledTimes(4);
    expect(deleteFiles).not.toHaveBeenCalled();
  });

  it('keeps a PDF of exactly 10 MB unchanged, with no thumbnail (FR-UPL-07)', async () => {
    const pdf = Buffer.concat([PDF, Buffer.alloc(TEN_MB - PDF.length)]);
    expect((await upload({ files: [pdf] })).status).toBe(201);
    expect(uploadFile).toHaveBeenCalledOnce();
    expect(uploadFile.mock.calls[0][0].equals(pdf)).toBe(true);
    expect(savedPaper.files.create[0]).toMatchObject({ mimeType: 'application/pdf', sizeBytes: TEN_MB, thumbUrl: undefined });
  });

  it.each([
    ['no files', () => [], 400, 'NO_FILES'],
    ['11 photos (TC-12)', () => Array(11).fill(photo), 400, 'TOO_MANY_FILES'],
    ['photos and a PDF (TC-13)', () => [photo, PDF], 400, 'MIXED_FILES'],
    ['two PDFs', () => [PDF, PDF], 400, 'MIXED_FILES'],
    ['text named .jpg (TC-14)', () => [Buffer.from('plain text')], 415, 'UNSUPPORTED_FILE_TYPE'],
    ['a cut-off photo', () => [photo.subarray(0, 100)], 415, 'UNSUPPORTED_FILE_TYPE'],
    ['HEIC (TC-15)', () => [HEIC], 415, 'HEIC_NOT_SUPPORTED'],
    ['one byte over 10 MB (TC-17)', () => [Buffer.concat([PDF, Buffer.alloc(TEN_MB)])], 413, 'FILE_TOO_LARGE'],
  ])('refuses %s', async (name, makeFiles, status, code) => {
    const answer = await upload({ files: makeFiles() });
    expect([answer.status, answer.body.error.code]).toEqual([status, code]);
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it.each([
    [{ schoolId: '' }, 'schoolId'],
    [{ courseCode: 'C1' }, 'courseCode'],
    [{ courseTitle: ' ' }, 'courseTitle'],
    [{ year: 1999 }, 'year'],
    [{ year: new Date().getFullYear() + 1 }, 'year'],
    [{ year: '' }, 'year'],
    [{ semester: 'FOURTH' }, 'semester'],
    [{ semester: 'THIRD' }, 'semester'],
    [{ examType: '' }, 'examType'],
    [{ level: 250 }, 'level'],
    [{ level: 500 }, 'level'],
  ])('refuses %j', async (changes, field) => {
    const { status, body } = await upload({ changes });
    expect([status, body.error.code, Object.keys(body.error.fields)]).toEqual([400, 'VALIDATION_ERROR', [field]]);
  });

  it('takes levels 100 to 400, and ignores the lecturer an old version of the app may send', async () => {
    for (const level of [100, 200, 300, 400]) {
      expect((await upload({ changes: { level, lecturer: 'Dr. Sample' } })).status).toBe(201);
      expect(savedPaper.level).toBe(level);
      expect(savedPaper).not.toHaveProperty('lecturer');
    }
  });

  it('refuses an unknown school, an unknown file field and a guest', async () => {
    expect((await upload({ field: 'other' })).body.error.code).toBe('VALIDATION_ERROR');
    prisma.school.findUnique.mockResolvedValue(null);
    expect((await upload()).body.error.fields).toHaveProperty('schoolId');
    expect((await upload({ token: 'wrong' })).status).toBe(401);
  });

  it('allows 20 papers a day (FR-UPL-09)', async () => {
    prisma.user.findUnique.mockResolvedValue({ _count: { papers: 20 } });
    expect(await upload()).toMatchObject({ status: 429, body: { error: { code: 'RATE_LIMITED' } } });
    expect(uploadFile).not.toHaveBeenCalled();
  });

  it('deletes every file when saving, or one of the uploads, fails (FR-UPL-10)', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    prisma.paper.create.mockRejectedValue(new Error('database down'));
    expect((await upload({ files: [photo, photo] })).status).toBe(500);
    expect(deleteFiles.mock.calls[0][0]).toHaveLength(4);

    deleteFiles.mockClear();
    prisma.paper.create.mockClear();
    uploadFile.mockRejectedValueOnce(new Error('Cloudinary down'));
    deleteFiles.mockRejectedValue(new Error('still down'));
    expect((await upload({ files: [photo, photo] })).status).toBe(500);
    expect(deleteFiles.mock.calls[0][0]).toHaveLength(4);
    expect(prisma.paper.create).not.toHaveBeenCalled();
  });

  it('explains a PDF that Cloudinary cannot read', async () => {
    uploadFile.mockRejectedValue(Object.assign(new Error('bad file'), { isBadFile: true }));
    expect((await upload({ files: [PDF] })).body.error.code).toBe('UNSUPPORTED_FILE_TYPE');
  });
});
