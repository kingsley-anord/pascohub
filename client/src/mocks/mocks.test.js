import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { changePassword, logIn, signUp } from '@/features/auth/mock';
import { getLeaderboard } from '@/features/leaderboard/mock';
import { deletePaper, getPaper, recordView, reportPaper, toggleVote } from '@/features/papers/mock';
import { getProfile } from '@/features/profile/mock';
import { getCourses, getSchools } from '@/features/schools/mock';
import { searchPapers } from '@/features/search/mock';
import { uploadPaper } from '@/features/upload/mock';
import { clearSession, setSession } from '@/lib/auth';

import { db } from './store';

const KNUST = 'kwame-nkrumah-university-of-science-and-technology';
const seed = structuredClone(db);
const PASSWORD = 'any-password';

/** Skips the mock's 300 to 800 ms wait. */
async function settle(promise) {
  const result = promise.then(
    (value) => ({ value }),
    (error) => ({ error }),
  );
  await vi.advanceTimersByTimeAsync(1000);
  const { value, error } = await result;
  if (error) throw error;
  return value;
}

async function logInAs(nickname) {
  setSession(await settle(logIn({ identifier: nickname, password: PASSWORD })));
}

const starsOf = async (nickname) => (await settle(getProfile(nickname))).user.stars;

beforeEach(() => {
  vi.useFakeTimers();
  Object.assign(db, structuredClone(seed));
});

afterEach(() => {
  clearSession();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe('seed data (docs/04-data-contract.md, "Mock data rules")', () => {
  it('is enough to see every state', () => {
    const coursesPerSchool = Object.values(Object.groupBy(db.courses, (course) => course.schoolId));
    expect(coursesPerSchool.filter((courses) => courses.length >= 3).length).toBeGreaterThanOrEqual(3);
    expect(db.papers.length).toBeGreaterThanOrEqual(30);
    expect(new Set(db.papers.map((paper) => paper.uploaderId)).size).toBeGreaterThanOrEqual(5);
    expect(db.papers.some((paper) => paper.fileKind === 'PDF')).toBe(true);
    expect(db.courses.some(({ id }) => db.papers.every((paper) => paper.courseId !== id))).toBe(true);
  });

  it('never shows an email in public answers', async () => {
    const answers = await Promise.all(
      [getProfile('sample_student'), getLeaderboard(), getPaper('p1'), searchPapers({ school: KNUST })].map(settle),
    );
    expect(JSON.stringify(answers)).not.toContain('@');
  });
});

describe('reading', () => {
  it('pages, filters and sorts papers', async () => {
    const first = await settle(searchPapers({ school: KNUST, course: 'csm 281' }));
    const second = await settle(searchPapers({ school: KNUST, course: 'csm 281', page: 2 }));
    expect(first).toMatchObject({ page: 1, pageSize: 20, total: 26 });
    expect(first.items).toHaveLength(20);
    expect(second.items).toHaveLength(6);

    const top = await settle(searchPapers({ school: KNUST, sort: 'top', semester: 'FIRST' }));
    const votes = top.items.map((paper) => paper.voteCount);
    expect(votes).toEqual(votes.toSorted((a, b) => b - a));
    expect(top.items.every((paper) => paper.semester === 'FIRST')).toBe(true);
  });

  it('keeps the papers of a course together across pages, newest year first', async () => {
    const { total } = await settle(searchPapers({ school: KNUST }));
    const pages = Array.from({ length: Math.ceil(total / 20) }, (_, index) => searchPapers({ school: KNUST, page: index + 1 }));
    const items = (await Promise.all(pages.map(settle))).flatMap((page) => page.items);
    expect(pages.length).toBeGreaterThan(1);
    expect(new Set(items.map(({ id }) => id)).size).toBe(total);
    const codes = items.map(({ course }) => course.code);
    expect(codes).toEqual(codes.toSorted());
    for (const code of new Set(codes)) {
      const years = items.filter(({ course }) => course.code === code).map(({ year }) => year);
      expect(years).toEqual(years.toSorted((a, b) => b - a));
    }
  });

  it('gives the newest papers of every school when none is picked, without hidden ones', async () => {
    const { items, total } = await settle(searchPapers({}));
    const active = db.papers.filter((paper) => paper.status === 'ACTIVE');
    expect(active.length).toBeLessThan(db.papers.length);
    expect(total).toBe(active.length);
    expect(new Set(items.map((paper) => paper.school.slug)).size).toBeGreaterThan(1);
    const dates = items.map((paper) => paper.createdAt);
    expect(dates).toEqual(dates.toSorted().toReversed());
  });

  it('finds courses by the start of the code or part of the title', async () => {
    const codes = async (q) => (await settle(getCourses(KNUST, q))).items.map((course) => course.code);
    expect(await codes('csm-2')).toEqual(['CSM281']);
    expect(await codes('electric')).toEqual(['EE152']);
  });

  it('hides a hidden paper from guests but not from an admin', async () => {
    await expect(settle(getPaper('p48'))).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await logInAs('study_buddy');
    expect((await settle(getPaper('p48'))).paper.status).toBe('HIDDEN');
  });

  it('follows ?mock=error once, and ?mock=empty', async () => {
    vi.stubGlobal('location', { search: '?mock=error' });
    await expect(settle(getSchools())).rejects.toMatchObject({ code: 'SERVER_ERROR' });
    expect((await settle(getSchools())).items).toHaveLength(db.schools.length);

    vi.stubGlobal('location', { search: '?mock=empty' });
    expect(await settle(getSchools())).toEqual({ items: [] });
  });
});

describe('writing', () => {
  it('signs up, and refuses a taken nickname or email', async () => {
    const details = { nickname: 'new_reader', email: 'new@example.com', password: PASSWORD };
    expect((await settle(signUp(details))).user).toMatchObject({ nickname: 'new_reader', stars: 0 });
    await expect(settle(signUp({ ...details, nickname: 'New_Reader' }))).rejects.toMatchObject({
      code: 'NICKNAME_TAKEN',
    });
    await expect(settle(signUp({ ...details, nickname: 'Admin' }))).rejects.toMatchObject({
      code: 'VALIDATION_ERROR',
    });
    await expect(settle(signUp({ ...details, nickname: 'other' }))).rejects.toMatchObject({ code: 'EMAIL_TAKEN' });
  });

  it('changes a password only for a signed-in person who knows the current one', async () => {
    const change = (changes) =>
      settle(changePassword({ currentPassword: PASSWORD, newPassword: 'another-password', ...changes }));
    await expect(change()).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    await logInAs('ama_reads');
    await expect(change({ currentPassword: 'wrong' })).rejects.toMatchObject({ code: 'INVALID_CREDENTIALS' });
    await expect(change({ newPassword: 'short' })).rejects.toMatchObject({ fields: { newPassword: expect.any(String) } });
    expect(await change()).toBeNull();
  });

  it('counts one view a day (1 star) and toggles an upvote (5 stars)', async () => {
    const paper = db.papers.find((row) => row.uploaderId === 'u2' && row.status === 'ACTIVE');
    const before = await starsOf('kofi_codes');
    await logInAs('ama_reads');

    expect((await settle(recordView(paper.id))).counted).toBe(true);
    expect((await settle(recordView(paper.id))).counted).toBe(false);
    expect((await settle(toggleVote(paper.id))).voted).toBe(true);
    expect(await starsOf('kofi_codes')).toBe(before + 6);
    expect((await settle(toggleVote(paper.id))).voted).toBe(false);
    expect(await starsOf('kofi_codes')).toBe(before + 1);
  });

  it('refuses guests, own papers and other people’s deletes', async () => {
    await expect(settle(toggleVote('p1'))).rejects.toMatchObject({ code: 'UNAUTHENTICATED' });
    const own = db.papers.find((row) => row.uploaderId === 'u3').id;
    const other = db.papers.find((row) => row.uploaderId === 'u2').id;
    await logInAs('ama_reads');
    await expect(settle(toggleVote(own))).rejects.toMatchObject({ code: 'OWN_PAPER' });
    await expect(settle(reportPaper(own, { reason: 'OTHER' }))).rejects.toMatchObject({ code: 'OWN_PAPER' });
    await expect(settle(deletePaper(other))).rejects.toMatchObject({ code: 'FORBIDDEN' });
    await settle(deletePaper(own));
    await expect(settle(getPaper(own))).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('hides a paper after 3 reports', async () => {
    const { id } = db.papers.find((row) => row.uploaderId === 'u1');
    const results = [];
    for (const nickname of ['kofi_codes', 'ama_reads', 'past_paper_pro']) {
      await logInAs(nickname);
      results.push((await settle(reportPaper(id, { reason: 'UNREADABLE' }))).hidden);
    }
    expect(results).toEqual([false, false, true]);
  });

  it('gives nothing to a hidden paper, not even from an admin, like the API', async () => {
    await logInAs('study_buddy');
    expect((await settle(recordView('p48'))).counted).toBe(false);
    await expect(settle(toggleVote('p48'))).rejects.toMatchObject({ code: 'NOT_FOUND' });
    await expect(settle(reportPaper('p48', { reason: 'OTHER' }))).rejects.toMatchObject({ code: 'NOT_FOUND' });
  });

  it('refuses a report note over 200 letters', async () => {
    await logInAs('ama_reads');
    const report = reportPaper('p2', { reason: 'OTHER', note: 'x'.repeat(201) });
    await expect(settle(report)).rejects.toMatchObject({ code: 'VALIDATION_ERROR' });
  });

  it('stops at 20 uploads a day', async () => {
    await logInAs('ama_reads');
    const mine = db.papers.find((paper) => paper.uploaderId === 'u3');
    const createdAt = new Date().toISOString();
    db.papers.push(...Array.from({ length: 20 }, (_, index) => ({ ...mine, id: `today${index}`, createdAt })));
    await expect(settle(uploadPaper(new FormData()))).rejects.toMatchObject({ code: 'RATE_LIMITED' });
  });

  it('uploads under a new course, and checks the files', async () => {
    await logInAs('sample_student');
    const makeForm = (...files) => {
      const form = new FormData();
      const fields = {
        schoolId: '6',
        courseCode: 'csm 399',
        courseTitle: 'Project Work',
        year: '2025',
        semester: 'FIRST',
        examType: 'END_OF_SEM',
      };
      Object.entries(fields).forEach(([name, value]) => form.set(name, value));
      files.forEach(([name, type]) => form.append('files[]', new File(['x'], name, { type })));
      return form;
    };
    const photo = ['page.jpg', 'image/jpeg'];
    const pdf = ['paper.pdf', 'application/pdf'];

    const { paper } = await settle(uploadPaper(makeForm(photo, photo)));
    expect(paper).toMatchObject({ course: { code: 'CSM399' }, fileCount: 2, viewer: { isOwner: true } });
    expect((await settle(searchPapers({ school: KNUST, course: 'CSM399' }))).total).toBe(1);

    const codeFor = (...files) => settle(uploadPaper(makeForm(...files))).catch((error) => error.code);
    expect(await codeFor()).toBe('NO_FILES');
    expect(await codeFor(photo, pdf)).toBe('MIXED_FILES');
    expect(await codeFor(...Array(11).fill(photo))).toBe('TOO_MANY_FILES');
    expect(await codeFor(['page.heic', 'image/heic'])).toBe('HEIC_NOT_SUPPORTED');
    expect(await codeFor(['notes.txt', 'text/plain'])).toBe('UNSUPPORTED_FILE_TYPE');
  });
});
