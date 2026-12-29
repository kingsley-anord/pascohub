import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { setSession } from '@/lib/auth';
import { showApiError } from '@/lib/formErrors';

import { logIn } from './api';

const schema = z.object({
  identifier: z.string().trim().min(1, 'Enter your nickname or email.'),
  password: z.string().min(1, 'Enter your password.'),
});

/** The log in form's rules and what it sends. The Log in page and the welcome screen share it. */
export function useLogInForm() {
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { identifier: '', password: '' } });

  /** Once someone is signed in, the page around the form moves on by itself. */
  async function logInWith(values) {
    try {
      setSession(await logIn(values));
    } catch (error) {
      showApiError(error, form);
    }
  }

  return { form, logInWith };
}
