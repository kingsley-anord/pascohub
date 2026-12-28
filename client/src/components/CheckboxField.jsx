import { useId } from 'react';

import { FieldError } from '@/components/Field';
import { Checkbox } from '@/components/ui/checkbox';

/** A tick box with its text. The whole line can be tapped. With react-hook-form, wrap it in a Controller. */
export function CheckboxField({ label, error, ...props }) {
  const id = useId();
  const errorId = `${id}-error`;
  return (
    <div>
      <div className="flex items-start gap-3">
        <Checkbox
          id={id}
          className="mt-2.5"
          aria-describedby={error ? errorId : undefined}
          aria-invalid={error ? true : undefined}
          {...props}
        />
        <label htmlFor={id} className="min-h-11 flex-1 cursor-pointer py-2.5">
          {label}
        </label>
      </div>
      {error && <FieldError id={errorId}>{error}</FieldError>}
    </div>
  );
}
