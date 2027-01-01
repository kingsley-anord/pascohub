import { ipKeyGenerator, rateLimit } from 'express-rate-limit';

import { AppError } from '../lib/AppError.js';
import { createFailureLimit } from '../lib/failureLimit.js';

const MINUTE_MS = 60 * 1000;
const WINDOW_MS = 15 * MINUTE_MS;

function refuse(res, waitMs, reason) {
  const minutes = Math.max(1, Math.ceil(waitMs / MINUTE_MS));
  res.set('Retry-After', String(Math.max(1, Math.ceil(waitMs / 1000))));
  return new AppError(
    'RATE_LIMITED',
    429,
    `${reason} Wait ${minutes} ${minutes === 1 ? 'minute' : 'minutes'}, then try again.`,
  );
}

/** Sign up: 10 tries per 15 minutes per network, whether they work or not (FR-AUTH-09). */
export const signUpLimit = rateLimit({
  windowMs: WINDOW_MS,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  handler: (req, res, next) =>
    next(refuse(res, req.rateLimit.resetTime - Date.now(), 'Too many sign-ups from your network.')),
});

const accountFailures = createFailureLimit({ max: 5, windowMs: WINDOW_MS });
const networkFailures = createFailureLimit({ max: 30, windowMs: WINDOW_MS });

/**
 * Runs one log in (FR-AUTH-06). Only wrong passwords count: 5 for one name from one network, or 30 from one network.
 * It counts the name as typed and never looks up whether it exists, so the limit can't tell anyone which accounts do.
 * That is also why a nickname and its email are counted apart.
 */
export async function limitLogIn({ req, res, identifier }, logIn) {
  const network = ipKeyGenerator(req.ip ?? ''); // one home's IPv6 addresses count as one network
  const toAccountKey = (name) => `${network} ${name}`;
  const account = toAccountKey(identifier);

  const networkWait = networkFailures.getWait(network);
  if (networkWait) throw refuse(res, networkWait, 'Too many wrong logins from your network.');
  const accountWait = accountFailures.getWait(account);
  if (accountWait) throw refuse(res, accountWait, 'Too many wrong logins.');

  accountFailures.start(account);
  networkFailures.start(network);
  let hasFailed = false;
  try {
    const session = await logIn();
    // The network's count stays, or an attacker could clear it by logging in to their own account.
    for (const name of [session.user.nickname, session.user.email]) accountFailures.reset(toAccountKey(name));
    return session;
  } catch (error) {
    hasFailed = error.code === 'INVALID_CREDENTIALS';
    throw error;
  } finally {
    accountFailures.finish(account, { hasFailed });
    networkFailures.finish(network, { hasFailed });
  }
}

const passwordChangeFailures = createFailureLimit({ max: 5, windowMs: WINDOW_MS });

/**
 * Runs one password change (FR-AUTH-10). 5 wrong current passwords block the account's changes, whatever the network:
 * only someone already logged in to it can try. Logins are counted apart, so this never locks anyone out.
 */
export async function limitPasswordChange({ res, userId }, change) {
  const wait = passwordChangeFailures.getWait(userId);
  if (wait) throw refuse(res, wait, 'Too many wrong passwords.');

  passwordChangeFailures.start(userId);
  let hasFailed = false;
  try {
    await change();
    passwordChangeFailures.reset(userId);
  } catch (error) {
    hasFailed = error.code === 'INVALID_CREDENTIALS';
    throw error;
  } finally {
    passwordChangeFailures.finish(userId, { hasFailed });
  }
}
