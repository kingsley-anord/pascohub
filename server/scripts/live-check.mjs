// Checks the papers API end to end against the database and Cloudinary folder in server/.env, using
// made-up users and files only, then deletes everything it made, also when a check fails.
// It never prints a setting. Run from server/:  node scripts/live-check.mjs
import { randomBytes } from 'node:crypto';

import { v2 as cloudinary } from 'cloudinary';
import sharp from 'sharp';

import { app } from '../src/app.js';
import { env } from '../src/config/env.js';
import { prisma } from '../src/lib/prisma.js';

if (env.NODE_ENV === 'production' || env.CLOUDINARY_FOLDER === 'prod') {
  stop('Refusing to run: these are production settings.');
}

const run = randomBytes(3).toString('hex');
const COURSE = `TST${run}`.toUpperCase();
const YEAR = new Date().getFullYear();
const mine = { nickname: { startsWith: `test_${run}_` } }; // the made-up users of this run
let failures = 0;

function check(name, got, want) {
  const ok = JSON.stringify(got) === JSON.stringify(want);
  if (!ok) failures += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${name}${ok ? '' : `\n      got  ${JSON.stringify(got)}\n      want ${JSON.stringify(want)}`}`);
}

// The kind of error only: a database error's full text can name the server's address.
const describe = (error) => [error.name, error.code].filter(Boolean).join(' ');

function stop(message) {
  console.error(message);
  process.exit(1);
}

const school = await prisma.school
  .findFirst({ select: { id: true, slug: true }, orderBy: { id: 'asc' } })
  .catch((error) => stop(`Can't read the database (${describe(error)}). Check server/.env and run: npx prisma migrate dev`));
if (!school) stop('The database has no schools. Run: npx prisma db seed');

const server = app.listen(0);
await new Promise((resolve) => server.once('listening', resolve));

async function call(method, path, { token, body } = {}) {
  const isForm = body instanceof FormData;
  const response = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: { ...(token && { Authorization: `Bearer ${token}` }), ...(body && !isForm && { 'Content-Type': 'application/json' }) },
    body: isForm || !body ? body : JSON.stringify(body),
  });
  return { status: response.status, body: await response.json() };
}
const codeOf = ({ status, body }) => [status, body.error?.code];

async function signUp(letter) {
  const nickname = `test_${run}_${letter}`;
  const { body } = await call('POST', '/auth/signup', {
    body: { nickname, email: `${nickname}@example.com`, password: randomBytes(12).toString('hex') },
  });
  return { token: body.token, ...body.user };
}
const starsOf = async ({ id }) => (await prisma.user.findUnique({ where: { id }, select: { stars: true } })).stars;

// --- Made-up files ---
const text = '<svg width="2400" height="1200"><rect width="100%" height="100%" fill="#fff"/><text x="80" y="300" font-size="120">Sample question paper</text></svg>';
const gps = { IFD0: { Make: 'SampleCam' }, IFD3: { GPSLatitudeRef: 'N', GPSLatitude: '5/1 36/1 0/1' } };
const sideways = await sharp(Buffer.from(text)).jpeg().withExif(gps).withMetadata({ orientation: 6 }).toBuffer();
const png = await sharp(Buffer.from(text)).resize(800).png().toBuffer();
function makePdf() {
  const page = 'BT /F1 24 Tf 60 700 Td (Sample question paper) Tj ET';
  const parts = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${page.length} >>\nstream\n${page}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ];
  let out = '%PDF-1.4\n';
  const at = parts.map((part, index) => { const start = out.length; out += `${index + 1} 0 obj\n${part}\nendobj\n`; return start; });
  const xref = out.length;
  out += `xref\n0 6\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}`;
  return Buffer.from(`${out}trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`);
}
const pdf = makePdf();
const heic = Buffer.concat([Buffer.from([0, 0, 0, 24]), Buffer.from('ftypheic\0\0\0\0mif1heic'), Buffer.alloc(64)]);

const DETAILS = { schoolId: school.id, courseCode: COURSE, courseTitle: 'Sample Course', year: YEAR, semester: 'FIRST', examType: 'MIDSEM' };
function upload(token, files, changes) {
  const form = new FormData();
  for (const [name, value] of Object.entries({ ...DETAILS, ...changes })) if (value !== undefined) form.set(name, value);
  files.forEach((file, index) => form.append('files[]', new Blob([file]), `sample-${index}.jpg`));
  return call('POST', '/papers', { token, body: form });
}

const countRows = async () => [await prisma.user.count(), await prisma.paper.count(), await prisma.course.count(), await prisma.vote.count(), await prisma.paperView.count(), await prisma.paperFile.count()];
const before = await countRows();

try {
  const [a, b, c] = [await signUp('a'), await signUp('b'), await signUp('c')];

  // --- Upload (B-06, B-07) ---
  const first = await upload(a.token, [sideways, png], { courseCode: `${COURSE.slice(0, 3).toLowerCase()} ${COURSE.slice(3)}`, level: 200, lecturer: 'Dr. Sample' });
  check('upload 2 photos: 201', first.status, 201);
  const paper = first.body.paper;
  check('  course code tidied up', paper.course, { code: COURSE, title: 'Sample Course' });
  check('  kind, count, level, viewer', [paper.fileKind, paper.fileCount, paper.level, paper.viewer], ['IMAGES', 2, 200, { hasVoted: false, hasReported: false, isOwner: true }]);
  const rows = await prisma.paperFile.findMany({ where: { paperId: paper.id }, orderBy: { order: 'asc' } });
  check('  keys are in CLOUDINARY_FOLDER', rows.every(({ storageKey }) => storageKey.startsWith(`${env.CLOUDINARY_FOLDER}/`) && storageKey.split('/').length === env.CLOUDINARY_FOLDER.split('/').length + 1), true);
  check('  thumbnail address uses the key plus _thumb', rows.every(({ thumbUrl, storageKey }) => thumbUrl.includes(`${storageKey}_thumb`)), true);
  const stored = await Promise.all([paper.files[0].url, paper.files[0].thumbUrl, paper.files[1].url].map(async (url) => {
    // As a browser asks. Without it, Cloudinary may answer a .webp address with a PNG.
    const response = await fetch(url, { headers: { Accept: 'image/webp' } });
    const { format, width, height, exif, orientation } = await sharp(Buffer.from(await response.arrayBuffer())).metadata();
    return [response.status, format, width, height, Boolean(exif), orientation ?? null];
  }));
  check('  sideways photo: upright 1200x2400, WebP, no EXIF or GPS', stored[0], [200, 'webp', 1200, 2400, false, null]);
  check('  thumbnail 400 wide', stored[1], [200, 'webp', 400, 800, false, null]);
  check('  small photo is not enlarged', stored[2], [200, 'webp', 800, 400, false, null]);

  const second = await upload(b.token, [pdf], { courseCode: `${COURSE.slice(0, 3)}-${COURSE.slice(3)}`, courseTitle: 'Another title', semester: 'SECOND' });
  check('upload a PDF: 201, no thumbnail, first title kept', [second.status, second.body.paper?.fileKind, second.body.paper?.thumbUrl, second.body.paper?.course.title], [201, 'PDF', null, 'Sample Course']);
  const pdfAnswer = await fetch(second.body.paper.files[0].url);
  check('  PDF opens as a PDF and is unchanged (a 401 here: turn on PDF delivery, SETUP.md step 5)', [pdfAnswer.status, pdfAnswer.headers.get('content-type'), Buffer.from(await pdfAnswer.arrayBuffer()).equals(pdf)], [200, 'application/pdf', true]);
  check('one course for every spelling', await prisma.course.count({ where: { code: COURSE } }), 1);
  check('uploading earns no stars', await starsOf(a), 0);

  const refused = [
    ['no login', () => upload(undefined, [png]), [401, 'UNAUTHENTICATED']],
    ['no files', () => upload(a.token, []), [400, 'NO_FILES']],
    ['11 photos', () => upload(a.token, Array(11).fill(png)), [400, 'TOO_MANY_FILES']],
    ['photos and a PDF', () => upload(a.token, [png, pdf]), [400, 'MIXED_FILES']],
    ['two PDFs', () => upload(a.token, [pdf, pdf]), [400, 'MIXED_FILES']],
    ['text named .jpg', () => upload(a.token, [Buffer.from('just text')]), [415, 'UNSUPPORTED_FILE_TYPE']],
    ['broken photo', () => upload(a.token, [sideways.subarray(0, 400)]), [415, 'UNSUPPORTED_FILE_TYPE']],
    ['HEIC', () => upload(a.token, [heic]), [415, 'HEIC_NOT_SUPPORTED']],
    ['a file over 10 MB', () => upload(a.token, [Buffer.concat([pdf, Buffer.alloc(10 * 1024 * 1024)])]), [413, 'FILE_TOO_LARGE']],
    ['next year', () => upload(a.token, [png], { year: YEAR + 1 }), [400, 'VALIDATION_ERROR']],
    ['unknown school', () => upload(a.token, [png], { schoolId: 999999 }), [400, 'VALIDATION_ERROR']],
  ];
  for (const [name, send, want] of refused) check(`refused: ${name}`, codeOf(await send()), want);

  // --- Search and paper page (B-08) ---
  const search = (rest) => call('GET', `/papers?school=${school.slug}&course=${COURSE}${rest}`);
  check('search: newest first', (await search('')).body.items.map(({ id }) => id), [second.body.paper.id, paper.id]);
  check('search: semester and year filters', [(await search('&semester=FIRST')).body.total, (await search(`&year=${YEAR - 1}`)).body.total], [1, 0]);
  check('search: page 2 is empty', [(await search('&page=2')).body.items.length, (await search('&page=2')).body.total], [0, 2]);
  check('search: needs a school', codeOf(await call('GET', '/papers')), [400, 'VALIDATION_ERROR']);
  check('search: unknown school', codeOf(await call('GET', '/papers?school=nope')), [404, 'NOT_FOUND']);
  const guestView = await call('GET', `/papers/${paper.id}`);
  check('guest opens a paper: no viewer block', [guestView.status, guestView.body.paper.viewer], [200, null]);
  check('no private fields', /email|passwordHash|uploaderId|storageKey/.test(JSON.stringify([guestView.body, (await search('')).body])), false);

  // --- Stars (B-09) ---
  const post = (user, action) => call('POST', `/papers/${paper.id}/${action}`, { token: user?.token });
  check('guest view and vote refused', [codeOf(await post(null, 'view')), codeOf(await post(null, 'vote'))], Array(2).fill([401, 'UNAUTHENTICATED']));
  check('own view never counts', (await post(a, 'view')).body, { counted: false, viewCount: 0 });
  check('own vote refused', codeOf(await post(a, 'vote')), [403, 'OWN_PAPER']);
  check('first view counts', (await post(b, 'view')).body, { counted: true, viewCount: 1 });
  check('second view today does not', (await post(b, 'view')).body, { counted: false, viewCount: 1 });
  check('5 views at the same moment count once', (await Promise.all(Array.from({ length: 5 }, () => post(c, 'view')))).filter(({ body }) => body.counted).length, 1);
  check('upvote', (await post(b, 'vote')).body, { voted: true, voteCount: 1 });
  check('stars: 2 views + 1 vote = 7', await starsOf(a), 7);
  check('viewer block shows the vote', (await call('GET', `/papers/${paper.id}`, { token: b.token })).body.paper.viewer, { hasVoted: true, hasReported: false, isOwner: false });
  check('search: top puts the voted paper first', (await search('&sort=top')).body.items[0].id, paper.id);
  check('upvote again takes it back', [(await post(b, 'vote')).body, await starsOf(a)], [{ voted: false, voteCount: 0 }, 2]);
  await Promise.all(Array.from({ length: 6 }, () => post(c, 'vote')));
  const after = await prisma.paper.findUnique({ where: { id: paper.id }, select: { voteCount: true, viewCount: true, _count: { select: { votes: true } } } });
  check('6 votes at once: counts, rows and stars still agree', [after.voteCount, await starsOf(a)], [after._count.votes, after.viewCount + 5 * after._count.votes]);

  // --- Hidden papers (FR-PAP-03) ---
  await prisma.paper.update({ where: { id: paper.id }, data: { status: 'HIDDEN' } });
  const open = async (user) => (await call('GET', `/papers/${paper.id}`, { token: user?.token })).status;
  check('hidden: guest 404, other user 404, owner 200', [await open(null), await open(b), await open(a)], [404, 404, 200]);
  check('hidden: gone from search, no views or votes', [(await search('')).body.total, codeOf(await post(b, 'view'))[0], codeOf(await post(b, 'vote'))[0]], [1, 404, 404]);

  // --- 20 a day (FR-UPL-09): 18 rows added directly, then 4 uploads at once for the 1 place left ---
  const { courseId } = await prisma.paper.findUnique({ where: { id: paper.id }, select: { courseId: true } });
  await prisma.paper.createMany({ data: Array.from({ length: 18 }, () => ({ courseId, uploaderId: a.id, year: YEAR, semester: 'THIRD', status: 'HIDDEN' })) });
  const rush = await Promise.all(Array.from({ length: 4 }, () => upload(a.token, [png])));
  check('20 a day: 1 of 4 uploads at once gets the last place', rush.map(({ status }) => status).toSorted(), [201, 429, 429, 429]);
  check('20 a day: then refused', codeOf(await upload(a.token, [png])), [429, 'RATE_LIMITED']);
} catch (error) {
  failures += 1;
  console.error('FAIL  the check itself stopped:', describe(error));
} finally {
  // --- Clean up: only what this run made ---
  const files = await prisma.paperFile.findMany({ where: { paper: { uploader: mine } }, select: { storageKey: true, thumbUrl: true } });
  const keys = files.flatMap(({ storageKey, thumbUrl }) => (thumbUrl ? [storageKey, `${storageKey}_thumb`] : [storageKey]));
  // The database is cleaned even when Cloudinary fails.
  const removed = await Promise.allSettled(keys.map((key) => cloudinary.uploader.destroy(key, { resource_type: 'image', invalidate: true })));
  const left = keys.filter((key, index) => removed[index].value?.result !== 'ok');
  check(`cleaned up: ${keys.length} Cloudinary files deleted`, left.length, 0);
  if (left.length) console.log(`      delete these by hand in Cloudinary:\n      ${left.join('\n      ')}`);
  await prisma.vote.deleteMany({ where: { user: mine } });
  await prisma.paper.deleteMany({ where: { uploader: mine } });
  await prisma.course.deleteMany({ where: { code: COURSE } });
  await prisma.user.deleteMany({ where: mine });
  check('cleaned up: database row counts are as before', await countRows(), before);
  await prisma.$disconnect();
  server.close();
}
console.log(failures ? `\n${failures} FAILED` : '\nAll passed');
process.exitCode = failures ? 1 : 0;
