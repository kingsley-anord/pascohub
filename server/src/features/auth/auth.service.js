import bcrypt from 'bcrypt';

import { AppError } from '../../lib/AppError.js';
import { prisma } from '../../lib/prisma.js';
import { createToken } from '../../lib/token.js';

const BCRYPT_COST = 10;
const BCRYPT_MAX_BYTES = 72; // bcrypt ignores everything after this
const UNIQUE_VIOLATION = 'P2002';

// Compared against when there is no such account, so both cases take the same time.
const UNUSED_HASH = bcrypt.hashSync('no account has this password', BCRYPT_COST);

// The only place that reads the email. Never add passwordHash here.
const ownAccountFields = {
  id: true,
  nickname: true,
  email: true,
  role: true,
  stars: true,
  createdAt: true,
};

const toOwnAccount = ({ id, nickname, email, role, stars, createdAt }) => ({
  id,
  nickname,
  email,
  role,
  stars,
  joinedAt: createdAt,
});

const toSession = (user) => ({ token: createToken(user), user: toOwnAccount(user) });

export function isPasswordShortEnough(password) {
  return Buffer.byteLength(password) <= BCRYPT_MAX_BYTES;
}

async function refuseTaken({ nickname, email }) {
  const taken = await prisma.user.findMany({
    where: { OR: [{ nickname }, { email }] },
    select: { nickname: true },
  });
  if (taken.length === 0) return;
  if (taken.some((user) => user.nickname === nickname)) {
    throw new AppError('NICKNAME_TAKEN', 409, 'That nickname is taken. Try another.');
  }
  throw new AppError('EMAIL_TAKEN', 409, 'That email already has an account. Log in instead.');
}

export async function signUp({ nickname, email, password }) {
  await refuseTaken({ nickname, email });
  const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  try {
    const user = await prisma.user.create({
      data: { nickname, email, passwordHash },
      select: ownAccountFields,
    });
    return toSession(user);
  } catch (error) {
    // Two people took the same name at the same moment: the database refused the second.
    if (error.code === UNIQUE_VIOLATION) await refuseTaken({ nickname, email });
    throw error;
  }
}

export async function logIn({ identifier, password }) {
  // A nickname can't contain @, so the text can only match one of the two.
  const user = await prisma.user.findFirst({
    where: { OR: [{ nickname: identifier }, { email: identifier }] },
    select: { ...ownAccountFields, passwordHash: true },
  });
  const isMatch = await bcrypt.compare(password, user?.passwordHash ?? UNUSED_HASH);
  if (!user || !isMatch || !isPasswordShortEnough(password)) {
    throw new AppError('INVALID_CREDENTIALS', 401, 'Wrong nickname, email or password.');
  }
  return toSession(user);
}

export async function getAccount(id) {
  const user = await prisma.user.findUnique({ where: { id }, select: ownAccountFields });
  if (!user) throw new AppError('UNAUTHENTICATED', 401, 'Log in to continue.');
  return toOwnAccount(user);
}

/** Logins on other devices keep working until they expire (D-050). */
export async function changePassword({ id, currentPassword, newPassword }) {
  const user = await prisma.user.findUnique({ where: { id }, select: { passwordHash: true } });
  if (!user) throw new AppError('UNAUTHENTICATED', 401, 'Log in to continue.');
  const isMatch = await bcrypt.compare(currentPassword, user.passwordHash);
  if (!isMatch || !isPasswordShortEnough(currentPassword)) {
    throw new AppError('INVALID_CREDENTIALS', 401, 'That is not your current password.');
  }
  const passwordHash = await bcrypt.hash(newPassword, BCRYPT_COST);
  await prisma.user.update({ where: { id }, data: { passwordHash }, select: { id: true } });
}
