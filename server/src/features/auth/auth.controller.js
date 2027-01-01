import { z } from 'zod';

import { validate } from '../../lib/validate.js';
import { limitLogIn, limitPasswordChange } from '../../middleware/rateLimits.js';
import * as service from './auth.service.js';

const BLOCKED_NICKNAMES = ['admin', 'api', 'support', 'moderator'];

// FR-AUTH-04: the rules for every new password.
const newPassword = z
  .string('Enter a password.')
  .min(8, 'Use at least 8 characters.')
  .refine(service.isPasswordShortEnough, 'That password is too long. Use at most 72 characters.');

const signUpBody = z.object({
  // Q-007: saved lowercase, so Kofi and kofi are the same person.
  nickname: z
    .string('Enter a nickname.')
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, 'Use 3 to 20 letters, digits or underscores.')
    .refine((name) => !BLOCKED_NICKNAMES.includes(name), 'That nickname is not allowed. Try another.'),
  email: z
    .string('Enter your email.')
    .trim()
    .toLowerCase()
    .max(254, 'That email is too long.')
    .pipe(z.email('Enter a full email address.')),
  password: newPassword,
});

const logInBody = z.object({
  identifier: z
    .string('Enter your nickname or email.')
    .trim()
    .toLowerCase()
    .min(1, 'Enter your nickname or email.')
    .max(254, 'That is too long for a nickname or email.'),
  password: z.string('Enter your password.').min(1, 'Enter your password.'),
});

const changePasswordBody = z.object({
  currentPassword: z.string('Enter your current password.').min(1, 'Enter your current password.'),
  newPassword,
});

export async function signUp(req, res) {
  res.status(201).json(await service.signUp(validate(signUpBody, req.body)));
}

export async function logIn(req, res) {
  const details = validate(logInBody, req.body);
  res.json(await limitLogIn({ req, res, identifier: details.identifier }, () => service.logIn(details)));
}

export async function getMe(req, res) {
  res.json({ user: await service.getAccount(req.user.id) });
}

export async function changePassword(req, res) {
  const passwords = validate(changePasswordBody, req.body);
  const { id } = req.user;
  await limitPasswordChange({ res, userId: id }, () => service.changePassword({ id, ...passwords }));
  res.status(204).end();
}
