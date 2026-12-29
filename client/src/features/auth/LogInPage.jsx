import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router';
import { z } from 'zod';

import { Field } from '@/components/Field';
import { Input } from '@/components/ui/input';
import { setSession } from '@/lib/auth';
import { showApiError } from '@/lib/formErrors';

import { logIn } from './api';
import { AuthForm } from './AuthForm';
import { readNext } from './nextPath';

const schema = z.object({
  identifier: z.string().trim().min(1, 'Enter your nickname or email.'),
  password: z.string().min(1, 'Enter your password.'),
});

export default function LogInPage() {
  const { search } = useLocation();
  const form = useForm({ resolver: zodResolver(schema), defaultValues: { identifier: '', password: '' } });
  const { errors } = form.formState;

  async function submit(values) {
    try {
      setSession(await logIn(values)); // GuestOnly then opens the next page
    } catch (error) {
      showApiError(error, form);
    }
  }

  return (
    <AuthForm
      title="Log in"
      description={readNext(search) === '/' ? undefined : 'Log in to continue.'}
      form={form}
      onSubmit={submit}
      submitLabel="Log in"
      other={{ question: 'New here?', label: 'Sign up', path: '/signup' }}
    >
      <Field label="Nickname or email" error={errors.identifier?.message}>
        {(control) => (
          <Input {...control} {...form.register('identifier')} autoComplete="username" autoCapitalize="none" spellCheck={false} />
        )}
      </Field>
      <Field label="Password" error={errors.password?.message}>
        {(control) => (
          <Input {...control} {...form.register('password')} type="password" autoComplete="current-password" />
        )}
      </Field>
    </AuthForm>
  );
}
