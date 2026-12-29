/**
 * Shows a failed request in a react-hook-form form: each message next to its field, anything else in
 * `errors.root`. `names` gives our field name for an API field or error code when they differ.
 */
export function showApiError(error, { setError, getValues }, names = {}) {
  const messages = error.fields ?? { [error.code]: error.message };
  const known = Object.keys(getValues());
  let hasFocus = false;
  for (const [key, message] of Object.entries(messages)) {
    const name = names[key] ?? key;
    if (known.includes(name)) {
      setError(name, { message }, { shouldFocus: !hasFocus });
      hasFocus = true;
    } else {
      setError('root', { message });
    }
  }
}
