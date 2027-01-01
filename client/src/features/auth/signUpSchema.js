import { z } from 'zod';

const BLOCKED_NICKNAMES = ['admin', 'api', 'support', 'moderator'];
const MAX_PASSWORD_BYTES = 72; // D-026

/** The rules for every new password (FR-AUTH-04). */
export const newPasswordSchema = z
  .string()
  .min(8, 'Use at least 8 characters.')
  .refine(
    (password) => new TextEncoder().encode(password).length <= MAX_PASSWORD_BYTES,
    'That password is too long. Use at most 72 characters.',
  );

/** The API's rules (FR-AUTH-02 to FR-AUTH-04), also used by the mock. */
export const signUpSchema = z.object({
  nickname: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9_]{3,20}$/, 'Use 3 to 20 letters, digits or underscores.')
    .refine((name) => !BLOCKED_NICKNAMES.includes(name), 'That nickname is not allowed. Try another.'),
  email: z
    .string()
    .trim()
    .toLowerCase()
    .max(254, 'That email is too long.')
    .pipe(z.email('Enter a full email address.')),
  password: newPasswordSchema,
});
