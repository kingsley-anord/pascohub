import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';

import { Field } from '@/components/Field';
import { Input } from '@/components/ui/input';
import { setSession } from '@/lib/auth';
import { showApiError } from '@/lib/formErrors';

import { signUp } from './api';
import { AuthForm } from './AuthForm';
import { signUpSchema } from './signUpSchema';

export default function SignUpPage() {
  const form = useForm({
    resolver: zodResolver(signUpSchema),
    defaultValues: { nickname: '', email: '', password: '' },
  });
  const { errors } = form.formState;

  async function submit(values) {
    try {
      setSession(await signUp(values)); // GuestOnly then opens the next page
    } catch (error) {
      showApiError(error, form, { NICKNAME_TAKEN: 'nickname', EMAIL_TAKEN: 'email' });
    }
  }

  return (
    <AuthForm
      title="Sign up"
      description="Your email stays private. Only your nickname is shown."
      form={form}
      onSubmit={submit}
      submitLabel="Sign up"
      other={{ question: 'Already have an account?', label: 'Log in', path: '/login' }}
    >
      <Field
        label="Nickname"
        hint="3 to 20 letters, digits or underscores. Don't use your real name."
        error={errors.nickname?.message}
      >
        {(control) => (
          <Input {...control} {...form.register('nickname')} autoComplete="username" autoCapitalize="none" spellCheck={false} />
        )}
      </Field>
      <Field label="Email" error={errors.email?.message}>
        {(control) => <Input {...control} {...form.register('email')} type="email" autoComplete="email" />}
      </Field>
      <Field label="Password" hint="At least 8 characters." error={errors.password?.message}>
        {(control) => (
          <Input {...control} {...form.register('password')} type="password" autoComplete="new-password" />
        )}
      </Field>
    </AuthForm>
  );
}
