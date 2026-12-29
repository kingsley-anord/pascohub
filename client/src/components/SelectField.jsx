import { Controller } from 'react-hook-form';

import { Field } from '@/components/Field';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const NONE = 'none'; // Radix doesn't allow an empty value in the list

/**
 * A short fixed list in a react-hook-form form. `options` is { value: label }, like the ones in lib/labels.js,
 * or [value, label] pairs where the order matters. An optional one can be emptied again.
 */
export function SelectField({ control, name, label, options, placeholder, hint, isOptional = false }) {
  const entries = Array.isArray(options) ? options : Object.entries(options);
  return (
    <Controller
      name={name}
      control={control}
      render={({ field: { value, onChange, onBlur, ref }, fieldState: { error } }) => (
        <Field label={label} hint={hint} isOptional={isOptional} error={error?.message}>
          {(field) => (
            <Select value={value} onValueChange={(next) => onChange(next === NONE ? '' : next)}>
              <SelectTrigger {...field} ref={ref} onBlur={onBlur}>
                <SelectValue placeholder={placeholder} />
              </SelectTrigger>
              <SelectContent>
                {isOptional && <SelectItem value={NONE}>Leave empty</SelectItem>}
                {entries.map(([code, text]) => (
                  <SelectItem key={code} value={code}>
                    {text}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          )}
        </Field>
      )}
    />
  );
}
