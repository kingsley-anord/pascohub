import { expect, it, vi } from 'vitest';

import { ApiError } from './ApiError';
import { showApiError } from './formErrors';

const makeForm = () => ({ setError: vi.fn(), getValues: () => ({ nickname: '', school: null }) });

it('puts messages next to their fields and focuses the first', () => {
  const form = makeForm();
  const fields = { nickname: 'Too short.', schoolId: 'Pick a school.' };
  showApiError(new ApiError('VALIDATION_ERROR', 'Too short.', { fields }), form, { schoolId: 'school' });
  expect(form.setError.mock.calls).toEqual([
    ['nickname', { message: 'Too short.' }, { shouldFocus: true }],
    ['school', { message: 'Pick a school.' }, { shouldFocus: false }],
  ]);
});

it('matches a code to a field, and shows the rest above the button', () => {
  const form = makeForm();
  showApiError(new ApiError('NICKNAME_TAKEN', 'Taken.'), form, { NICKNAME_TAKEN: 'nickname' });
  showApiError(new ApiError('RATE_LIMITED', 'Wait.'), form);
  expect(form.setError).toHaveBeenNthCalledWith(1, 'nickname', { message: 'Taken.' }, { shouldFocus: true });
  expect(form.setError).toHaveBeenNthCalledWith(2, 'root', { message: 'Wait.' });
});
