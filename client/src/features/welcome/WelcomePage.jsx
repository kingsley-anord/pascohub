import { ArrowRight } from 'lucide-react';
import { useEffect } from 'react';
import { Link } from 'react-router';

import { Field, FieldError } from '@/components/Field';
import { PasswordInput } from '@/components/PasswordInput';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { setBrowsing } from '@/features/auth/browsing';
import { useLogInForm } from '@/features/auth/useLogInForm';

/** S-10: sign in, create an account, or look around first. Signing in or browsing shows Home in its place. */
export function WelcomePage() {
  useEffect(() => startNextPageAtTop, []);
  return (
    <>
      <title>Welcome to PascoHub</title>
      <LogInSection />
      <section
        aria-label="Other ways in"
        className="flex flex-col items-center px-6 pt-14 pb-[max(1.5rem,env(safe-area-inset-bottom))]"
      >
        <div className="flex w-full max-w-sm flex-col gap-2">
          <Button asChild variant="outline" size="lg">
            <Link to="/signup">Create account</Link>
          </Button>
          <Button variant="ghost" size="lg" onClick={() => setBrowsing(true)}>
            Browse without signing in
          </Button>
        </div>
      </section>
    </>
  );
}

/** Home takes this screen's place without a new address, so the scroll and the focus are ours to reset. */
function startNextPageAtTop() {
  window.scrollTo(0, 0);
  document.getElementById('main')?.focus({ preventScroll: true });
}

/** Red can't be read on blue, so messages get a white background here. */
const ON_BLUE =
  '[&_label]:text-white [&_[role=alert]]:rounded-md [&_[role=alert]]:bg-white [&_[role=alert]]:px-3 [&_[role=alert]]:py-1.5 [&_input]:focus-visible:outline-white';

function LogInSection() {
  const { form, logInWith } = useLogInForm();
  const { errors, isSubmitting } = form.formState;
  return (
    <section className="relative isolate flex flex-1 flex-col items-center justify-center rounded-b-3xl bg-primary px-6 pt-[max(2rem,env(safe-area-inset-top))] pb-14 text-white">
      <Papers />
      <div className="flex w-full max-w-sm flex-col gap-6">
        <div className="flex flex-col items-center text-center">
          <img src="/icon.svg" alt="" className="size-24" />
          <h1 className="mt-2 text-2xl font-bold">Welcome to PascoHub!</h1>
          <p className="mt-1">Find and share past exam questions.</p>
        </div>
        <form noValidate onSubmit={form.handleSubmit(logInWith)} className={`flex flex-col gap-4 ${ON_BLUE}`}>
          {errors.root && <FieldError>{errors.root.message}</FieldError>}
          <Field label="Nickname or email" error={errors.identifier?.message}>
            {(control) => (
              <Input {...control} {...form.register('identifier')} autoComplete="username" autoCapitalize="none" spellCheck={false} />
            )}
          </Field>
          <Field label="Password" error={errors.password?.message}>
            {(control) => (
              <PasswordInput {...control} {...form.register('password')} autoComplete="current-password" enterKeyHint="go" />
            )}
          </Field>
          {/* On the edge of the blue section, half in and half out. */}
          <Button
            type="submit"
            isLoading={isSubmitting}
            className="absolute bottom-0 left-1/2 size-16 -translate-x-1/2 translate-y-1/2 rounded-full border-4 border-primary bg-white p-0 text-primary shadow-lg hover:bg-primary-soft active:bg-primary-soft disabled:opacity-100 focus-visible:-outline-offset-8"
          >
            {!isSubmitting && <ArrowRight className="size-7" aria-hidden="true" />}
            <span className="sr-only">Log in</span>
          </Button>
        </form>
      </div>
    </section>
  );
}

/** Faint sheets of paper behind the form, like the ones in the logo. */
function Papers() {
  return (
    <div aria-hidden="true" className="absolute inset-0 -z-10 overflow-hidden rounded-b-3xl">
      <div className="absolute -top-10 -left-16 h-56 w-40 -rotate-12 rounded-2xl bg-white/5" />
      <div className="absolute -top-20 -right-12 h-56 w-40 rotate-12 rounded-2xl bg-white/5" />
      <div className="absolute -right-20 bottom-6 h-56 w-40 -rotate-6 rounded-2xl bg-white/5" />
      <div className="absolute -bottom-20 -left-14 h-56 w-40 rotate-6 rounded-2xl bg-white/5" />
    </div>
  );
}
