import { z } from 'zod';

import { newPasswordSchema } from './signUpSchema';

/** The change password form (FR-AUTH-10). `confirmPassword` is only checked here and never sent. */
export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, 'Enter your current password.'),
    newPassword: newPasswordSchema,
    confirmPassword: z.string(),
  })
  .refine(({ newPassword, confirmPassword }) => newPassword === confirmPassword, {
    path: ['confirmPassword'],
    message: "The two new passwords don't match.",
  });
