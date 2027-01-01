import { zodResolver } from '@hookform/resolvers/zod';
import { KeyRound } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { toast } from 'sonner';

import { Field, FieldError } from '@/components/Field';
import { PasswordInput } from '@/components/PasswordInput';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { showApiError } from '@/lib/formErrors';

import { changePassword } from './api';
import { changePasswordSchema } from './changePasswordSchema';

/** For signed-in people, on their own profile (FR-AUTH-10). */
export function ChangePasswordButton() {
  const [isOpen, setIsOpen] = useState(false);
  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        <Button variant="outline">
          <KeyRound aria-hidden="true" />
          Change password
        </Button>
      </DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Change password</DialogTitle>
          <DialogDescription>You stay logged in here and on your other devices.</DialogDescription>
        </DialogHeader>
        <ChangePasswordForm onDone={() => setIsOpen(false)} />
      </DialogContent>
    </Dialog>
  );
}

function ChangePasswordForm({ onDone }) {
  const form = useForm({
    resolver: zodResolver(changePasswordSchema),
    defaultValues: { currentPassword: '', newPassword: '', confirmPassword: '' },
  });
  const { errors, isSubmitting } = form.formState;

  async function submit({ currentPassword, newPassword }) {
    try {
      await changePassword({ currentPassword, newPassword });
      toast.success('Your password is changed');
      onDone();
    } catch (error) {
      showApiError(error, form, { INVALID_CREDENTIALS: 'currentPassword' });
    }
  }

  return (
    <form noValidate onSubmit={form.handleSubmit(submit)} className="flex flex-col gap-5">
      <Field label="Current password" error={errors.currentPassword?.message}>
        {(control) => (
          <PasswordInput {...control} {...form.register('currentPassword')} autoComplete="current-password" />
        )}
      </Field>
      <Field label="New password" hint="At least 8 characters." error={errors.newPassword?.message}>
        {(control) => (
          <PasswordInput
            {...control}
            {...form.register('newPassword', { deps: 'confirmPassword' })}
            autoComplete="new-password"
          />
        )}
      </Field>
      <Field label="Confirm new password" error={errors.confirmPassword?.message}>
        {(control) => (
          <PasswordInput {...control} {...form.register('confirmPassword')} autoComplete="new-password" />
        )}
      </Field>
      {errors.root && <FieldError>{errors.root.message}</FieldError>}
      <DialogFooter>
        <DialogClose asChild>
          <Button variant="outline">Cancel</Button>
        </DialogClose>
        <Button type="submit" isLoading={isSubmitting}>
          Change password
        </Button>
      </DialogFooter>
    </form>
  );
}
