import { useLocation } from 'react-router';

import { Field } from '@/components/Field';
import { Input } from '@/components/ui/input';

import { AuthForm } from './AuthForm';
import { readNext } from './nextPath';
import { useLogInForm } from './useLogInForm';

export default function LogInPage() {
  const { search } = useLocation();
  const { form, logInWith } = useLogInForm(); // GuestOnly opens the next page
  const { errors } = form.formState;

  return (
    <AuthForm
      title="Log in"
      description={readNext(search) === '/' ? undefined : 'Log in to continue.'}
      form={form}
      onSubmit={logInWith}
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
