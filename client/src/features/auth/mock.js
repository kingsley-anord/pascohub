import { ApiError } from '@/lib/ApiError';
import { respond } from '@/mocks/respond';
import { db, makeToken, nextId, requireViewer, toOwnAccount, validationError } from '@/mocks/store';

const MIN_PASSWORD_LENGTH = 8;
const BLOCKED_NICKNAMES = ['admin', 'api', 'support', 'moderator'];

export function signUp({ nickname: typedNickname, email, password }) {
  return respond(() => {
    const nickname = typedNickname.trim().toLowerCase();
    const cleanEmail = email.trim().toLowerCase();
    if (!/^[a-z0-9_]{3,20}$/.test(nickname)) {
      throw validationError({
        nickname: 'Use 3 to 20 letters, digits or underscores.',
      });
    }
    if (BLOCKED_NICKNAMES.includes(nickname)) {
      throw validationError({ nickname: 'That nickname is not allowed. Try another.' });
    }
    if (password.length < MIN_PASSWORD_LENGTH) {
      throw validationError({ password: `Use at least ${MIN_PASSWORD_LENGTH} characters.` });
    }
    if (db.users.some((user) => user.nickname === nickname)) {
      throw new ApiError('NICKNAME_TAKEN', 'That nickname is taken. Try another.', { status: 409 });
    }
    if (db.users.some((user) => user.email === cleanEmail)) {
      throw new ApiError('EMAIL_TAKEN', 'That email already has an account. Log in instead.', {
        status: 409,
      });
    }
    const user = {
      id: nextId('u'),
      nickname,
      email: cleanEmail,
      role: 'USER',
      joinedAt: new Date().toISOString(),
    };
    db.users.push(user);
    return { token: makeToken(user), user: toOwnAccount(user) };
  });
}

/** Mocks never store passwords: any password of 8 characters or more works, a shorter one is "wrong". */
export function logIn({ identifier, password }) {
  return respond(() => {
    const text = identifier.trim().toLowerCase();
    const user = db.users.find((row) => row.nickname === text || row.email === text);
    if (!user || password.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError('INVALID_CREDENTIALS', 'Wrong nickname, email or password.', { status: 401 });
    }
    return { token: makeToken(user), user: toOwnAccount(user) };
  });
}

export function getMe() {
  return respond(() => ({ user: toOwnAccount(requireViewer()) }));
}
