import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { app } from '../../app.js';
import { prisma } from '../../lib/prisma.js';
import { createToken } from '../../lib/token.js';

// Reading papers and earning stars, with a stand-in for the database.
vi.mock('../../lib/prisma.js', () => ({
  prisma: {
    $transaction: vi.fn(),
    $queryRaw: vi.fn(),
    school: { findUnique: vi.fn() },
    user: { update: vi.fn() },
    paper: { findMany: vi.fn(), findUnique: vi.fn(), findUniqueOrThrow: vi.fn(), count: vi.fn(), update: vi.fn() },
    paperView: { createMany: vi.fn() },
    vote: { count: vi.fn(), create: vi.fn(), deleteMany: vi.fn() },
    report: { count: vi.fn() },
  },
}));

const OWNER = { id: 'owner', role: 'USER' };
const OTHER = { id: 'other', role: 'USER' };
const ADMIN = { id: 'admin', role: 'ADMIN' };

let server;
let paper;

async function call(method, path, user) {
  const response = await fetch(`http://localhost:${server.address().port}/api/papers${path}`, {
    method,
    headers: user ? { Authorization: `Bearer ${typeof user === 'string' ? user : createToken(user)}` } : {},
  });
  return { status: response.status, body: await response.json() };
}

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
});

afterAll(() => server.close());

beforeEach(() => {
  vi.resetAllMocks();
  paper = {
    id: 'p1',
    uploaderId: OWNER.id,
    uploader: { nickname: 'sample_student' },
    status: 'ACTIVE',
    viewCount: 3,
    voteCount: 1,
    course: { code: 'CSC201', title: 'Data Structures', school: { slug: 'a', name: 'A', shortName: null } },
    files: [{ id: 'f1', url: 'u', thumbUrl: null, mimeType: 'application/pdf', order: 1 }],
    _count: { files: 1 },
  };
  prisma.$transaction.mockImplementation((work) => work(prisma));
  prisma.$queryRaw.mockResolvedValue([{ id: 'p1' }]);
  prisma.school.findUnique.mockResolvedValue({ id: 7 });
  prisma.paper.findUnique.mockImplementation(async () => paper);
  prisma.paper.findUniqueOrThrow.mockImplementation(async () => paper);
  prisma.paper.findMany.mockImplementation(async () => [paper]);
  prisma.paper.count.mockResolvedValue(21);
  prisma.paper.update.mockResolvedValue({ uploaderId: OWNER.id, viewCount: 4, voteCount: 2 });
  prisma.vote.count.mockResolvedValue(1);
  prisma.report.count.mockResolvedValue(0);
});

describe('GET /papers', () => {
  it('searches active papers only, 20 a page, with the filters given (FR-SRCH-01 to FR-SRCH-03)', async () => {
    const { body } = await call('GET', '?school=a&course=csc-201&year=2024&semester=FIRST&sort=top&page=2');
    expect(body).toMatchObject({ page: 2, pageSize: 20, total: 21, items: [{ fileKind: 'PDF', fileCount: 1 }] });
    const query = prisma.paper.findMany.mock.calls[0][0];
    expect(query).toMatchObject({
      where: { status: 'ACTIVE', course: { schoolId: 7, code: 'CSC201' }, year: 2024, semester: 'FIRST' },
      skip: 20,
      take: 20,
    });
    expect(query.orderBy.slice(0, 2)).toEqual([{ voteCount: 'desc' }, { viewCount: 'desc' }]);
  });

  it('treats empty filters as not given', async () => {
    expect((await call('GET', '?school=a&course=&year=&semester=&page=')).body.page).toBe(1);
    expect((await call('GET', '?semester=THIRD')).status).toBe(200); // older papers have it
    expect(prisma.paper.findMany.mock.calls[0][0].where).toEqual({ status: 'ACTIVE', course: { schoolId: 7 } });
  });

  it.each(['', '&sort=newest', '&course=CSC201&year=2024&semester=FIRST&page=2'])(
    'sorts one school course by course, newest year first, before it cuts the pages (FR-SRCH-05): "%s"',
    async (query) => {
      expect((await call('GET', `?school=a${query}`)).status).toBe(200);
      expect(prisma.paper.findMany.mock.calls[0][0].orderBy).toEqual([
        { course: { code: 'asc' } },
        { year: 'desc' },
        { semester: 'desc' },
        { createdAt: 'desc' },
        { id: 'desc' }, // never two papers in the same place, so none is missed between pages
      ]);
    },
  );

  it.each(['', '?school='])('gives the newest active papers of every school for "%s"', async (query) => {
    const { status, body } = await call('GET', query);
    expect(status).toBe(200);
    expect(prisma.school.findUnique).not.toHaveBeenCalled();
    const { where, orderBy, select } = prisma.paper.findMany.mock.calls[0][0];
    expect(where).toEqual({ status: 'ACTIVE', course: {} });
    expect(prisma.paper.count).toHaveBeenCalledWith({ where });
    expect(orderBy[0]).toEqual({ createdAt: 'desc' });
    // Nothing private is read, and nothing internal is sent.
    expect(select.uploader).toEqual({ select: { nickname: true } });
    expect(body.items[0]).toMatchObject({ school: { name: 'A' }, uploader: { nickname: 'sample_student' } });
    for (const field of ['uploaderId', 'status', 'files', 'reportCount']) expect(body.items[0]).not.toHaveProperty(field);
  });

  it('says so when the school does not exist, instead of showing every school', async () => {
    prisma.school.findUnique.mockResolvedValue(null);
    expect(await call('GET', '?school=nope')).toMatchObject({ status: 404, body: { error: { code: 'NOT_FOUND' } } });
    expect(prisma.paper.findMany).not.toHaveBeenCalled();
  });

  it.each(['?page=0', '?school=a&page=0', '?school=a&year=soon', '?school=a&sort=old', '?school=a&school=b'])(
    'refuses "%s"',
    async (query) => {
      expect(await call('GET', query)).toMatchObject({ status: 400, body: { error: { code: 'VALIDATION_ERROR' } } });
    },
  );
});

describe('GET /papers/:id', () => {
  it('gives guests no viewer block, also with a bad token, and never the uploader id', async () => {
    for (const user of [undefined, 'expired-token']) {
      const { status, body } = await call('GET', '/p1', user);
      expect([status, body.paper.viewer]).toEqual([200, null]);
      expect(JSON.stringify(body)).not.toContain('uploaderId');
    }
    expect((await call('GET', '/p1', OTHER)).body.paper.viewer).toEqual({
      hasVoted: true,
      hasReported: false,
      isOwner: false,
    });
  });

  it('shows a hidden paper only to its uploader and admins (FR-PAP-03)', async () => {
    paper.status = 'HIDDEN';
    const statuses = [undefined, OTHER, OWNER, ADMIN].map(async (user) => (await call('GET', '/p1', user)).status);
    expect(await Promise.all(statuses)).toEqual([404, 404, 200, 200]);
  });
});

describe('the thumbnail', () => {
  const thumbOf = async (file) => {
    paper.files = [{ ...paper.files[0], ...file }];
    return (await call('GET', '/p1')).body.paper.thumbUrl;
  };

  it("is a PDF's first page as a picture, also for PDFs from before", async () => {
    const url = 'https://res.cloudinary.com/sample/image/upload/v17/dev/a.pdf';
    expect(await thumbOf({ url })).toBe('https://res.cloudinary.com/sample/image/upload/pg_1,c_limit,w_400/v17/dev/a.jpg');
    expect(await thumbOf({ url: 'https://files.test/a.pdf' })).toBeNull();
  });

  it("is a photo's own thumbnail", async () => {
    expect(await thumbOf({ mimeType: 'image/webp', url: 'https://files.test/a', thumbUrl: 'https://files.test/a_thumb' })).toBe(
      'https://files.test/a_thumb',
    );
  });
});

describe('stars', () => {
  it('counts a first view: +1 view and +1 star (FR-STAR-01, FR-STAR-03)', async () => {
    prisma.paperView.createMany.mockResolvedValue({ count: 1 });
    expect((await call('POST', '/p1/view', OTHER)).body).toEqual({ counted: true, viewCount: 4 });
    const [{ day }] = prisma.paperView.createMany.mock.calls[0][0].data;
    expect(day.toISOString()).toMatch(/T00:00:00.000Z$/);
    expect(prisma.user.update).toHaveBeenCalledWith(
      expect.objectContaining({ where: { id: OWNER.id }, data: { stars: { increment: 1 } } }),
    );
  });

  it('does not count a repeat view, an own view or a view of a hidden paper (FR-STAR-02)', async () => {
    prisma.paperView.createMany.mockResolvedValue({ count: 0 });
    const notCounted = { counted: false, viewCount: 3 };
    expect((await call('POST', '/p1/view', OTHER)).body).toEqual(notCounted);
    expect((await call('POST', '/p1/view', OWNER)).body).toEqual(notCounted);
    paper.status = 'HIDDEN';
    expect((await call('POST', '/p1/view', ADMIN)).body).toEqual(notCounted);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('upvotes for 5 stars and takes them back (FR-STAR-04)', async () => {
    prisma.vote.deleteMany.mockResolvedValueOnce({ count: 0 }).mockResolvedValueOnce({ count: 1 });
    expect((await call('POST', '/p1/vote', OTHER)).body.voted).toBe(true);
    expect((await call('POST', '/p1/vote', OTHER)).body.voted).toBe(false);
    expect(prisma.user.update.mock.calls.map(([{ data }]) => data.stars)).toEqual([{ increment: 5 }, { decrement: 5 }]);
  });

  it('refuses guests, own papers and hidden papers (FR-STAR-05)', async () => {
    expect((await call('POST', '/p1/view')).status).toBe(401);
    expect((await call('POST', '/p1/vote')).status).toBe(401);
    expect(await call('POST', '/p1/vote', OWNER)).toMatchObject({ status: 403, body: { error: { code: 'OWN_PAPER' } } });
    paper.status = 'HIDDEN';
    expect((await call('POST', '/p1/vote', ADMIN)).status).toBe(404);
    expect(prisma.$transaction).not.toHaveBeenCalled();
  });

  it('answers NOT_FOUND when the paper is hidden or deleted at the same moment', async () => {
    prisma.paperView.createMany.mockResolvedValue({ count: 1 });
    prisma.paper.update.mockRejectedValue(Object.assign(new Error('gone'), { code: 'P2025' }));
    expect((await call('POST', '/p1/view', OTHER)).status).toBe(404);
    prisma.$queryRaw.mockResolvedValue([]);
    expect((await call('POST', '/p1/vote', OTHER)).status).toBe(404);
  });
});
