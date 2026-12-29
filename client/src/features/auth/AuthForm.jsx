import { Link, useLocation } from 'react-router';

import { FieldError } from '@/components/Field';
import { PageHeader } from '@/components/PageHeader';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';

/** The frame that Log in and Sign up share. `other` links to the other one and keeps `next`. */
export function AuthForm({ title, description, form, onSubmit, submitLabel, other, children }) {
  const { search } = useLocation();
  const { errors, isSubmitting } = form.formState;
  return (
    <div className="mx-auto flex w-full max-w-md flex-col gap-6">
      <PageHeader title={title} description={description} />
      <Card className="p-4 md:p-6">
        <form noValidate onSubmit={form.handleSubmit(onSubmit)} className="flex flex-col gap-5">
          {errors.root && <FieldError>{errors.root.message}</FieldError>}
          {children}
          <Button type="submit" size="lg" isLoading={isSubmitting}>
            {submitLabel}
          </Button>
        </form>
      </Card>
      <p className="text-center text-gray-600">
        {other.question}{' '}
        <Button asChild variant="link" className="px-1">
          <Link to={other.path + search}>{other.label}</Link>
        </Button>
      </p>
    </div>
  );
}
