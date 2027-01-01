import { ApiError } from '@/lib/ApiError';
import { respond } from '@/mocks/respond';
import { db, makeToken, nextId, requireViewer, toOwnAccount, validationError } from '@/mocks/store';

import { newPasswordSchema, signUpSchema } from './signUpSchema';

const MIN_PASSWORD_LENGTH = 8;

export function signUp(details) {
  return respond(() => {
    const { data, error } = signUpSchema.safeParse(details);
    if (error) {
      throw validationError(
        Object.fromEntries(error.issues.toReversed().map(({ path, message }) => [path[0], message])),
      );
    }
    const { nickname, email } = data;
    if (db.users.some((user) => user.nickname === nickname)) {
      throw new ApiError('NICKNAME_TAKEN', 'That nickname is taken. Try another.', { status: 409 });
    }
    if (db.users.some((user) => user.email === email)) {
      throw new ApiError('EMAIL_TAKEN', 'That email already has an account. Log in instead.', {
        status: 409,
      });
    }
    const user = {
      id: nextId('u'),
      nickname,
      email,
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

/** Like logIn: any current password of 8 characters or more is right. The new one isn't stored, so the old one still works. */
export function changePassword({ currentPassword, newPassword }) {
  return respond(() => {
    requireViewer();
    const { error } = newPasswordSchema.safeParse(newPassword);
    if (error) throw validationError({ newPassword: error.issues[0].message });
    if (currentPassword.length < MIN_PASSWORD_LENGTH) {
      throw new ApiError('INVALID_CREDENTIALS', 'That is not your current password.', { status: 401 });
    }
    return null;
  });
}
