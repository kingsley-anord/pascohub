import jwt from 'jsonwebtoken';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest';

import { app } from './app.js';
import { env } from './config/env.js';
import { prisma } from './lib/prisma.js';

// A small stand-in for the database, so these tests run anywhere. The real one is checked by hand in each PR.
vi.mock('./lib/prisma.js', () => ({
  prisma: {
    user: { findMany: vi.fn(), findFirst: vi.fn(), findUnique: vi.fn(), create: vi.fn(), update: vi.fn() },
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
  return { status: response.status, headers: response.headers, body: response.status === 204 ? null : await response.json() };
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
  prisma.user.update.mockImplementation(async ({ where, data }) =>
    Object.assign(users.find(({ id }) => id === where.id), data),
  );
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
    for (let count = 0; count < 5; count += 1) await logIn('nobody', 'wrong password', chain(`203.0.${block}.7`));
    expect((await logIn('nobody', 'wrong password', chain(`203.0.${block}.7`))).status).toBe(429);
    expect((await logIn('nobody', 'wrong password', chain(`203.0.${block}.8`))).status).toBe(401);
  });

  it('tells browsers to keep no copy of an answer', async () => {
    expect((await call('GET', '/auth/me')).headers.get('cache-control')).toBe('no-store');
  });
});

describe('the log in and sign up limits (FR-AUTH-06, FR-AUTH-09)', () => {
  const WRONG = 'wrong password';
  const newNetwork = () => `198.51.100.${(lastVisitor += 1) % 250}`;
  const statusOf = async (...details) => (await logIn(...details)).status;
  async function fail(name, times, ip) {
    for (let count = 0; count < times; count += 1) expect(await statusOf(name, WRONG, ip)).toBe(401);
  }

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    await signUp();
  });
  afterEach(() => vi.useRealTimers());

  it('blocks one account from one network for 15 minutes after 5 wrong passwords (TC-10)', async () => {
    const ip = newNetwork();
    await fail('sample_student', 5, ip);
    vi.advanceTimersByTime(3.5 * 60 * 1000);
    const blocked = await logIn(' Sample_Student ', DETAILS.password, ip); // even the right password
    expect([blocked.status, blocked.body.error]).toEqual([
      429,
      { code: 'RATE_LIMITED', message: 'Too many wrong logins. Wait 12 minutes, then try again.' },
    ]);
    expect(blocked.headers.get('retry-after')).toBe('690');

    expect(await statusOf('sample_student', DETAILS.password, newNetwork())).toBe(200); // another network
    expect(await statusOf('someone_else', WRONG, ip)).toBe(401); // another account
    vi.advanceTimersByTime(11.5 * 60 * 1000);
    expect(await statusOf('sample_student', DETAILS.password, ip)).toBe(200);
  });

  it('starts the count again after a correct login, by nickname or email', async () => {
    const ip = newNetwork();
    await fail('sample_student', 4, ip);
    expect(await statusOf('student@example.com', DETAILS.password, ip)).toBe(200);
    await fail('sample_student', 4, ip);
    expect(await statusOf('sample_student', DETAILS.password, ip)).toBe(200);
  });

  it('counts only wrong passwords, not correct logins, empty forms or our own failures', async () => {
    const ip = newNetwork();
    for (let count = 0; count < 6; count += 1) {
      expect(await statusOf('sample_student', DETAILS.password, ip)).toBe(200);
      expect(await statusOf('sample_student', '', ip)).toBe(400);
    }
    const log = vi.spyOn(console, 'error').mockImplementation(() => {});
    for (let count = 0; count < 6; count += 1) {
      prisma.user.findFirst.mockRejectedValueOnce(new Error('database asleep'));
      expect(await statusOf('sample_student', DETAILS.password, ip)).toBe(500);
    }
    expect(JSON.stringify(log.mock.calls)).not.toContain(DETAILS.password);
    log.mockRestore();
    expect(await statusOf('sample_student', DETAILS.password, ip)).toBe(200);
  });

  it('answers the same for an account that exists and one that does not', async () => {
    const answers = async (name) => {
      const ip = newNetwork();
      const list = [];
      for (let count = 0; count < 7; count += 1) {
        const { status, body, headers } = await logIn(name, WRONG, ip);
        list.push([status, body, [...headers].filter(([header]) => header !== 'date')]);
      }
      return list;
    };
    const known = await answers('sample_student');
    expect(known.map(([status]) => status)).toEqual([401, 401, 401, 401, 401, 429, 429]);
    expect(await answers('student@example.com')).toEqual(known);
    expect(await answers('nobody_here')).toEqual(known);
  });

  it('blocks a network after 30 failed logins, also when its own account logs in between', async () => {
    const ip = newNetwork();
    for (let count = 0; count < 30; count += 1) {
      if (count % 10 === 9) expect(await statusOf('sample_student', DETAILS.password, ip)).toBe(200);
      await fail(`guess_${count}`, 1, ip);
    }
    const { status, body } = await logIn('sample_student', DETAILS.password, ip);
    expect([status, body.error.message]).toEqual([
      429,
      'Too many wrong logins from your network. Wait 15 minutes, then try again.',
    ]);
    expect(await statusOf('sample_student', DETAILS.password, newNetwork())).toBe(200);
  });

  it('checks at most 5 of many guesses sent at the same moment', async () => {
    const ip = newNetwork();
    const statuses = await Promise.all(Array.from({ length: 20 }, () => statusOf('sample_student', WRONG, ip)));
    expect(statuses.filter((status) => status === 401)).toHaveLength(5);
  });

  it('counts the IPv6 addresses of one network together', async () => {
    for (let count = 1; count <= 5; count += 1) await fail('sample_student', 1, `2001:db8:1:1::${count}`);
    expect(await statusOf('sample_student', WRONG, '2001:db8:1:1::99')).toBe(429);
    expect(await statusOf('sample_student', WRONG, '2001:db8:2:1::1')).toBe(401);
  });

  it('allows 10 sign-ups per network, apart from logins', async () => {
    const ip = newNetwork();
    const trySignUp = () => call('POST', '/auth/signup', { body: {}, ip });
    await fail('nobody', 5, ip);
    for (let count = 0; count < 10; count += 1) expect((await trySignUp()).status).toBe(400);
    const { status, body } = await trySignUp();
    expect([status, body.error]).toEqual([
      429,
      { code: 'RATE_LIMITED', message: 'Too many sign-ups from your network. Wait 15 minutes, then try again.' },
    ]);
    expect(await statusOf('sample_student', DETAILS.password, ip)).toBe(200);
  });
});

describe('changing the password (FR-AUTH-10)', () => {
  const NEW_PASSWORD = 'even longer than before';
  let token;
  let lastUser = 0;

  const change = (body, options) =>
    call('POST', '/auth/change-password', {
      body: { currentPassword: DETAILS.password, newPassword: NEW_PASSWORD, ...body },
      token,
      ...options,
    });
  const guess = (options) => change({ currentPassword: 'wrong password' }, options);

  beforeEach(async () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    await signUp();
    users[0].id = `changer${(lastUser += 1)}`; // the limit counts per account, so each test has its own
    token = (await logIn('sample_student', DETAILS.password)).body.token;
  });
  afterEach(() => vi.useRealTimers());

  it('saves a new hash, so only the new password logs in', async () => {
    const { status, body } = await change();
    expect([status, body]).toEqual([204, null]);
    expect(users[0].passwordHash).toMatch(/^\$2b\$10\$/);
    expect((await logIn('sample_student', DETAILS.password)).status).toBe(401);
    expect((await logIn('sample_student', NEW_PASSWORD)).status).toBe(200);
  });

  it('changes only the account of the token', async () => {
    await signUp({ nickname: 'other', email: 'other@example.com' });
    const before = users[1].passwordHash;
    expect((await change({ id: users[1].id, nickname: 'other' })).status).toBe(204);
    expect(users[1].passwordHash).toBe(before);
  });

  it('refuses guests, bad tokens and an account that is gone', async () => {
    const gone = jwt.sign({ role: 'USER' }, env.JWT_SECRET, { subject: 'nobody' });
    for (const badToken of [undefined, 'forged', gone]) {
      const { status, body } = await change({}, { token: badToken });
      expect([status, body.error.code]).toEqual([401, 'UNAUTHENTICATED']);
    }
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it('refuses a wrong current password', async () => {
    const { status, body } = await guess();
    expect([status, body.error]).toEqual([
      401,
      { code: 'INVALID_CREDENTIALS', message: 'That is not your current password.' },
    ]);
    expect(prisma.user.update).not.toHaveBeenCalled();
  });

  it.each([
    [{ currentPassword: '' }, 'currentPassword'],
    [{ currentPassword: undefined }, 'currentPassword'],
    [{ newPassword: undefined }, 'newPassword'],
    [{ newPassword: 'short' }, 'newPassword'],
    [{ newPassword: 'é'.repeat(37) }, 'newPassword'], // 74 bytes
  ])('refuses %j', async (changes, field) => {
    const { status, body } = await change(changes);
    expect([status, body.error.code]).toEqual([400, 'VALIDATION_ERROR']);
    expect(Object.keys(body.error.fields)).toEqual([field]);
  });

  it('blocks changes for 15 minutes after 5 wrong passwords, on any network, but not logins', async () => {
    for (let count = 0; count < 5; count += 1) expect((await guess()).status).toBe(401); // a new network each time
    vi.advanceTimersByTime(3.5 * 60 * 1000);
    const blocked = await change(); // even the right password
    expect([blocked.status, blocked.body.error]).toEqual([
      429,
      { code: 'RATE_LIMITED', message: 'Too many wrong passwords. Wait 12 minutes, then try again.' },
    ]);
    expect(blocked.headers.get('retry-after')).toBe('690');
    expect((await logIn('sample_student', DETAILS.password)).status).toBe(200);
    vi.advanceTimersByTime(11.5 * 60 * 1000);
    expect((await change()).status).toBe(204);
  });

  it('leaves other accounts on the same network alone', async () => {
    const ip = '192.0.2.1';
    await signUp({ nickname: 'other', email: 'other@example.com' });
    const other = (await logIn('other', DETAILS.password)).body.token;
    for (let count = 0; count < 5; count += 1) await guess({ ip });
    expect((await change({}, { ip })).status).toBe(429);
    expect((await change({}, { ip, token: other })).status).toBe(204);
  });

  it('starts the count again after a correct password, and never counts a form mistake', async () => {
    for (let count = 0; count < 4; count += 1) await guess();
    for (let count = 0; count < 6; count += 1) expect((await change({ newPassword: 'short' })).status).toBe(400);
    expect((await change({ newPassword: DETAILS.password })).status).toBe(204);
    for (let count = 0; count < 4; count += 1) expect((await guess()).status).toBe(401);
    expect((await change()).status).toBe(204);
  });

  it('checks at most 5 of many guesses sent at the same moment', async () => {
    const answers = await Promise.all(Array.from({ length: 20 }, () => guess()));
    expect(answers.filter(({ status }) => status === 401)).toHaveLength(5);
  });
});
