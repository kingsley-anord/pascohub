import { AppError } from './AppError.js';

/** Returns the checked input, or throws VALIDATION_ERROR with a message for each wrong field. */
export function validate(schema, input) {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  const fields = {};
  for (const { path, message } of result.error.issues) {
    const name = path[0] ?? 'form';
    fields[name] ??= message;
  }
  throw new AppError('VALIDATION_ERROR', 400, Object.values(fields)[0], fields);
}
