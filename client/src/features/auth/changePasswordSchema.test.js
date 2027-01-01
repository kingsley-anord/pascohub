import { expect, it } from 'vitest';

import { changePasswordSchema } from './changePasswordSchema';

const VALID = { currentPassword: 'old one', newPassword: 'long enough', confirmPassword: 'long enough' };

it('accepts a good new password typed twice', () => {
  expect(changePasswordSchema.safeParse(VALID).success).toBe(true);
});

it.each([
  [{ currentPassword: '' }, 'currentPassword', 'Enter your current password.'],
  [{ newPassword: 'short', confirmPassword: 'short' }, 'newPassword', 'Use at least 8 characters.'],
  [
    { newPassword: 'é'.repeat(37), confirmPassword: 'é'.repeat(37) }, // 74 bytes
    'newPassword',
    'That password is too long. Use at most 72 characters.',
  ],
  [{ confirmPassword: '' }, 'confirmPassword', "The two new passwords don't match."],
  [{ confirmPassword: 'Long enough' }, 'confirmPassword', "The two new passwords don't match."],
])('refuses %j', (changes, field, message) => {
  const { error } = changePasswordSchema.safeParse({ ...VALID, ...changes });
  expect(error.issues.map((issue) => [issue.path[0], issue.message])).toEqual([[field, message]]);
});
