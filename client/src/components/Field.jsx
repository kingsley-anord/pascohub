import { useId } from 'react';

import { Label } from '@/components/ui/label';

/** The error line under a form control. */
export function FieldError({ id, children }) {
  return (
    <p id={id} role="alert" className="text-sm font-medium text-error">
      {children}
    </p>
  );
}

/**
 * A label, one control, a hint and an error message, linked together for screen readers.
 *
 *   <Field label="Nickname" hint="3 to 20 characters" error={errors.nickname?.message}>
 *     {(control) => <Input {...control} {...register('nickname')} />}
 *   </Field>
 */
export function Field({ label, hint, error, isOptional = false, isLabelHidden = false, children }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const describedBy = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  return (
    <div className="flex flex-col gap-1.5">
      <Label htmlFor={id} className={isLabelHidden ? 'sr-only' : undefined}>
        {label}
        {isOptional && <span className="font-normal text-gray-600"> (optional)</span>}
      </Label>
      {children({
        id,
        'aria-describedby': describedBy || undefined,
        'aria-invalid': error ? true : undefined,
      })}
      {hint && (
        <p id={hintId} className="text-sm text-gray-600">
          {hint}
        </p>
      )}
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
