import jwt from 'jsonwebtoken';
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './lib/prisma.js';

// A small stand-in for the database, so these tests run anywhere. The real one is checked by hand in each PR.
vi.mock('./lib/prisma.js', () => ({
  prisma: {
    user: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn() },
    school: { findMany: vi.fn(), findUnique: vi.fn() },
    course: { findMany: vi.fn() },
  },
}));

const DETAILS = { nickname: 'Sample_Student', email: 'Student@Example.com', password: 'long enough' };

let server;
let users;
let lastVisitor = 0;

const matches = (user, { OR }) =>
  OR.some((rule) => Object.entries(rule).every(([name, value]) => user[name] === value));

/** Each call comes from a new address unless `ip` is given, so the rate limit stays out of the way. */
async function call(method, path, { body, token, ip = `10.0.0.${(lastVisitor += 1)}`, headers } = {}) {
  const response = await fetch(`http://localhost:${server.address().port}/api${path}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      'X-Forwarded-For': ip,
      ...(token && { Authorization: `Bearer ${token}` }),
      ...headers,
    },
    body: typeof body === 'string' ? body : JSON.stringify(body),
  });
  return { status: response.status, headers: response.headers, body: await response.json() };
}

const signUp = (changes) => call('POST', '/auth/signup', { body: { ...DETAILS, ...changes } });
const logIn = (identifier, password, ip) =>
  call('POST', '/auth/login', { body: { identifier, password }, ip });

beforeAll(async () => {
  server = app.listen(0);
  await new Promise((resolve) => server.once('listening', resolve));
});

afterAll(() => server.close());

beforeEach(() => {
  vi.resetAllMocks();
  users = [];
  prisma.user.findMany.mockImplementation(async ({ where }) => users.filter((user) => matches(user, where)));
  prisma.user.findFirst.mockImplementation(async ({ where }) => users.find((user) => matches(user, where)) ?? null);
  prisma.user.findUnique.mockImplementation(async ({ where }) => users.find(({ id }) => id === where.id) ?? null);
  prisma.user.create.mockImplementation(async ({ data }) => {
    const user = { id: `u${users.length + 1}`, role: 'USER', stars: 0, createdAt: new Date(), ...data };
    users.push(user);
    return user;
  });
});

describe('every answer', () => {
  it('answers the health check, with security headers, for the one allowed site', async () => {
    const { status, body, headers } = await call('GET', '/health');
    expect([status, body]).toEqual([200, { ok: true }]);
    expect(headers.get('x-content-type-options')).toBe('nosniff');
    expect(headers.get('x-powered-by')).toBeNull();
    expect(headers.get('access-control-allow-origin')).toBe(env.CLIENT_ORIGIN);
  });

  it('uses the error shape for unknown paths, broken JSON and unexpected failures (FR-SYS-01)', async () => {
    expect(await call('GET', '/nothing')).toMatchObject({ status: 404, body: { error: { code: 'NOT_FOUND' } } });
    expect(await call('POST', '/auth/login', { body: '{broken' })).toMatchObject({
      status: 400,
      body: { error: { code: 'VALIDATION_ERROR' } },
    });

    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    prisma.school.findMany.mockRejectedValue(new Error('secret detail'));
    const { status, body } = await call('GET', '/schools');
    expect([status, body.error.code]).toEqual([500, 'SERVER_ERROR']);
    expect(JSON.stringify(body)).not.toContain('secret detail');
    expect(log).toHaveBeenCalledOnce();
  });
});

describe('schools', () => {
  it('lists schools', async () => {
    const items = [{ id: 1, name: 'A', shortName: null, aliases: [], slug: 'a' }];
    prisma.school.findMany.mockResolvedValue(items);
    expect((await call('GET', '/schools')).body).toEqual({ items });
  });

  it('searches the courses of one school', async () => {
    prisma.school.findUnique.mockResolvedValue({ id: 7 });
    prisma.course.findMany.mockResolvedValue([]);
    expect(await call('GET', '/schools/a/courses?q=csc%202')).toMatchObject({ status: 200, body: { items: [] } });
    expect(prisma.course.findMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: {
          schoolId: 7,
          OR: [{ code: { startsWith: 'CSC2' } }, { title: { contains: 'csc 2', mode: 'insensitive' } }],
        },
        take: 20,
      }),
    );
  });

  it('refuses an unknown school or two searches at once', async () => {
    prisma.school.findUnique.mockResolvedValue(null);
    expect((await call('GET', '/schools/x/courses')).body.error.code).toBe('NOT_FOUND');
    expect((await call('GET', '/schools/x/courses?q=a&q=b')).body.error.code).toBe('VALIDATION_ERROR');
  });
});

describe('accounts', () => {
  it('signs up, saves lowercase and a hash, and returns only the own-account fields', async () => {
    const { status, body } = await signUp();
    expect(status).toBe(201);
    expect(body.user).toEqual({
      id: 'u1',
      nickname: 'sample_student',
      email: 'student@example.com',
      role: 'USER',
      stars: 0,
      joinedAt: expect.any(String),
    });
    expect(users[0].passwordHash).toMatch(/^\$2b\$10\$/);
    expect((await call('GET', '/auth/me', { token: body.token })).body.user).toEqual(body.user);
  });

  it.each([
    [{ nickname: 'ab' }, 'nickname'],
    [{ nickname: 'has space' }, 'nickname'],
    [{ nickname: 'Admin' }, 'nickname'],
    [{ nickname: undefined }, 'nickname'],
    [{ email: 'not-an-email' }, 'email'],
    [{ password: 'short' }, 'password'],
    [{ password: 'é'.repeat(37) }, 'password'], // 74 bytes
  ])('refuses %j', async (changes, field) => {
    const { status, body } = await signUp(changes);
    expect([status, body.error.code]).toEqual([400, 'VALIDATION_ERROR']);
    expect(Object.keys(body.error.fields)).toEqual([field]);
  });

  it('refuses a taken nickname or email, whatever the capitals (TC-08)', async () => {
    await signUp();
    expect(await signUp({ nickname: 'SAMPLE_student', email: 'b@example.com' })).toMatchObject({
      status: 409,
      body: { error: { code: 'NICKNAME_TAKEN' } },
    });
    expect((await signUp({ nickname: 'other' })).body.error.code).toBe('EMAIL_TAKEN');
  });

  it('says taken when someone else signs up at the same moment', async () => {
    prisma.user.create.mockImplementation(async ({ data }) => {
      users.push({ id: 'u9', ...data });
      throw Object.assign(new Error('unique'), { code: 'P2002' });
    });
    expect((await signUp()).body.error.code).toBe('NICKNAME_TAKEN');
  });

  it('logs in by nickname or email, with one message for every mistake (TC-09)', async () => {
    await signUp();
    expect((await logIn('Sample_Student', DETAILS.password)).status).toBe(200);
    expect((await logIn('student@example.com', DETAILS.password)).status).toBe(200);

    const wrongPassword = await logIn('sample_student', 'wrong password');
    const noAccount = await logIn('nobody', DETAILS.password);
    expect([wrongPassword.status, wrongPassword.body.error.code]).toEqual([401, 'INVALID_CREDENTIALS']);
    expect(noAccount.body).toEqual(wrongPassword.body);
  });

  it('refuses a missing, forged or expired token, and one whose account is gone', async () => {
    const sign = (secret, options) => jwt.sign({ role: 'ADMIN' }, secret, { subject: 'u1', ...options });
    const tokens = [
      undefined,
      sign('another-secret'),
      sign(env.JWT_SECRET, { expiresIn: -1 }),
      sign(env.JWT_SECRET),
      jwt.sign({ role: 'ADMIN' }, null, { subject: 'u1', algorithm: 'none' }),
    ];
    for (const token of tokens) {
      const { status, body } = await call('GET', '/auth/me', { token });
      expect([status, body.error.code]).toEqual([401, 'UNAUTHENTICATED']);
    }
  });

  it.each([
    ['one proxy', (visitor) => visitor],
    ['Cloudflare, then Render', (visitor) => `${visitor}, 172.70.1.1, 10.20.0.1`],
    ['a made-up address in front', (visitor) => `1.2.3.${(lastVisitor += 1) % 250}, ${visitor}, 172.70.1.1`],
  ])('counts each visitor apart behind %s', async (name, chain) => {
    const block = 100 + name.length; // its own addresses for each case
    for (let count = 0; count < 10; count += 1) await logIn('nobody', 'wrong password', chain(`203.0.${block}.7`));
    expect((await logIn('nobody', 'wrong password', chain(`203.0.${block}.7`))).status).toBe(429);
    expect((await logIn('nobody', 'wrong password', chain(`203.0.${block}.8`))).status).toBe(401);
  });

  it('tells browsers to keep no copy of an answer', async () => {
    expect((await call('GET', '/auth/me')).headers.get('cache-control')).toBe('no-store');
  });

  it('allows 10 tries per address, sign up and log in together (TC-10)', async () => {
    const ip = '10.1.1.1';
    await call('POST', '/auth/signup', { body: {}, ip });
    for (let count = 0; count < 9; count += 1) await logIn('nobody', 'wrong password', ip);
    expect(await logIn('nobody', 'wrong password', ip)).toMatchObject({
      status: 429,
      body: { error: { code: 'RATE_LIMITED' } },
    });
    expect((await logIn('nobody', 'wrong password', '10.1.1.2')).status).toBe(401);
  });
});
