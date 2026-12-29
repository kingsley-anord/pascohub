import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { app } from '../../app.js';
import { deleteFiles } from '../../lib/cloudinary.js';
import { prisma } from '../../lib/prisma.js';
import { createToken } from '../../lib/token.js';

// Reporting and deleting papers, profiles and the leaderboard, with stand-ins for the database and Cloudinary.
vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    user: { findUnique: vi.fn(), findMany: vi.fn(), update: vi.fn() },
    paper: { findMany: vi.fn(), findUnique: vi.fn(), update: vi.fn(), delete: vi.fn() },
    report: { createMany: vi.fn() },
  },
}));
vi.mock('../../lib/cloudinary.js', async (importOriginal) => ({ ...(await importOriginal()), deleteFiles: vi.fn() }));

const OWNER = { id: 'owner', role: 'USER' };
const OTHER = { id: 'other', role: 'USER' };
const ADMIN = { id: 'admin', role: 'ADMIN' };
const EARNED = { uploaderId: OWNER.id, viewCount: 3, voteCount: 2 }; // 3 + 2 x 5 = 13 stars

let server;
let paper;

async function call(method, path, user, body) {
  const response = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: { 'Content-Type': 'application/json', ...(user && { Authorization: `Bearer ${createToken(user)}` }) },
    body: body && JSON.stringify(body),
  });
  return { status: response.status, body: response.status === 204 ? null : await response.json() };
}
const report = (user, body = { reason: 'UNREADABLE' }) => call('POST', '/papers/p1/report', user, body);
const remove = (user) => call('DELETE', '/papers/p1', user);
const starChanges = () => prisma.user.update.mock.calls.map(([{ where, data }]) => [where.id, data.stars]);

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
});

afterAll(() => server.close());

beforeEach(() => {
  vi.resetAllMocks();
  paper = {
    uploaderId: OWNER.id,
    status: 'ACTIVE',
    files: [
      { storageKey: 'dev/a', thumbUrl: 'https://files.test/a_thumb' },
      { storageKey: 'dev/b', thumbUrl: null },
    ],
  };
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.$queryRaw.mockResolvedValue([{ id: 'p1' }]);
  prisma.paper.findUnique.mockImplementation(async () => paper);
  prisma.report.createMany.mockResolvedValue({ count: 1 });
  prisma.paper.update.mockResolvedValue({ ...EARNED, reportCount: 1 });
  prisma.paper.delete.mockImplementation(async () => ({ ...EARNED, status: paper.status }));
  deleteFiles.mockResolvedValue();
});

describe('POST /papers/:id/report', () => {
  it('saves the reason and the note (FR-REP-01)', async () => {
    const { status, body } = await report(OTHER, { reason: 'OTHER', note: ' Page 2 is missing ' });
    expect([status, body]).toEqual([200, { reported: true, hidden: false }]);
    expect(prisma.report.createMany.mock.calls[0][0].data).toEqual([
      { paperId: 'p1', userId: 'other', reason: 'OTHER', note: 'Page 2 is missing' },
    ]);
    expect(starChanges()).toEqual([]);
  });

  it('hides the paper on the 3rd report and takes its stars off (FR-REP-02, FR-STAR-06)', async () => {
    prisma.paper.update.mockResolvedValue({ ...EARNED, reportCount: 3 });
    expect((await report(OTHER)).body).toEqual({ reported: true, hidden: true });
    expect(prisma.paper.update.mock.calls[1][0].data).toEqual({ status: 'HIDDEN' });
    expect(starChanges()).toEqual([[OWNER.id, { decrement: 13 }]]);
  });

  it.each([
    [{}, 'reason'],
    [{ reason: 'BORING' }, 'reason'],
    [{ reason: 'OTHER', note: 'x'.repeat(201) }, 'note'],
  ])('refuses %j', async (body, field) => {
    const answer = await report(OTHER, body);
    expect([answer.status, Object.keys(answer.body.error.fields)]).toEqual([400, [field]]);
  });

  it('refuses guests, the uploader, a second report and a hidden paper (FR-REP-04)', async () => {
    expect((await report()).body.error.code).toBe('UNAUTHENTICATED');
    expect(await report(OWNER)).toMatchObject({ status: 403, body: { error: { code: 'OWN_PAPER' } } });
    prisma.report.createMany.mockResolvedValue({ count: 0 });
    expect(await report(OTHER)).toMatchObject({ status: 409, body: { error: { code: 'ALREADY_REPORTED' } } });
    paper.status = 'HIDDEN';
    expect((await report(OTHER)).body.error.code).toBe('NOT_FOUND');
    expect(prisma.paper.update).not.toHaveBeenCalled();
  });
});

describe('DELETE /papers/:id', () => {
  it.each([
    ['its uploader', OWNER],
    ['an admin', ADMIN],
  ])('lets %s delete it, with its files and stars (FR-PAP-04)', async (name, user) => {
    expect(await remove(user)).toEqual({ status: 204, body: null });
    expect(deleteFiles).toHaveBeenCalledWith(['dev/a', 'dev/a_thumb', 'dev/b']);
    expect(starChanges()).toEqual([[OWNER.id, { decrement: 13 }]]);
  });

  it('does not take the stars of a hidden paper off twice', async () => {
    paper.status = 'HIDDEN';
    expect((await remove(OWNER)).status).toBe(204);
    expect(starChanges()).toEqual([]);
  });

  it('refuses everyone else, and says not found for a hidden or unknown paper', async () => {
    expect((await remove()).status).toBe(401);
    expect(await remove(OTHER)).toMatchObject({ status: 403, body: { error: { code: 'FORBIDDEN' } } });
    paper.status = 'HIDDEN';
    expect((await remove(OTHER)).status).toBe(404);
    paper = null;
    expect((await remove(ADMIN)).status).toBe(404);
    expect(deleteFiles).not.toHaveBeenCalled();
    expect(prisma.paper.delete).not.toHaveBeenCalled();
  });

  it('keeps the paper when its files cannot be deleted, so the person can try again', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    deleteFiles.mockRejectedValue(new Error('Cloudinary down'));
    expect((await remove(OWNER)).status).toBe(500);
    expect(prisma.paper.delete).not.toHaveBeenCalled();
  });
});

describe('GET /users/:nickname', () => {
  it('gives the public fields and active papers only, whatever the capitals (FR-PROF-01)', async () => {
    const createdAt = '2026-01-10T09:00:00.000Z';
    prisma.user.findUnique.mockResolvedValue({ id: 'u1', nickname: 'sample_student', stars: 7, createdAt });
    prisma.paper.findMany.mockResolvedValue([]);
    expect((await call('GET', '/users/Sample_Student')).body).toEqual({
      user: { nickname: 'sample_student', stars: 7, joinedAt: createdAt },
      papers: [],
    });
    expect(prisma.user.findUnique.mock.calls[0][0].where).toEqual({ nickname: 'sample_student' });
    expect(prisma.paper.findMany.mock.calls[0][0]).toMatchObject({
      where: { uploaderId: 'u1', status: 'ACTIVE' },
      take: 50,
    });
  });

  it('answers NOT_FOUND for an unknown person', async () => {
    prisma.user.findUnique.mockResolvedValue(null);
    expect((await call('GET', '/users/nobody')).body.error.code).toBe('NOT_FOUND');
  });
});

describe('GET /leaderboard', () => {
  it('ranks the top 50 by stars, without people who have none (FR-LDR-01)', async () => {
    prisma.user.findMany.mockResolvedValue([
      { nickname: 'kofi_codes', stars: 9 },
      { nickname: 'ama_reads', stars: 2 },
    ]);
    expect((await call('GET', '/leaderboard')).body.items).toEqual([
      { rank: 1, nickname: 'kofi_codes', stars: 9 },
      { rank: 2, nickname: 'ama_reads', stars: 2 },
    ]);
    expect(prisma.user.findMany).toHaveBeenCalledWith(
      expect.objectContaining({ where: { stars: { gt: 0 } }, take: 50 }),
    );
  });

  it('gives people with the same stars the same rank', async () => {
    const stars = [9, 9, 4, 4, 1];
    prisma.user.findMany.mockResolvedValue(stars.map((count, index) => ({ nickname: `student_${index}`, stars: count })));
    expect((await call('GET', '/leaderboard')).body.items.map(({ rank }) => rank)).toEqual([1, 1, 3, 3, 5]);
  });
});
