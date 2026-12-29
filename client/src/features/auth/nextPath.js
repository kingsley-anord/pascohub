/** The log-in address that brings the person back to `location` afterwards. */
export function toLogin({ pathname, search = '' }) {
  return `/login?next=${encodeURIComponent(pathname + search)}`;
}

/** Where to go after logging in: `next`, but only if it is a page of this app, or else Home. */
export function readNext(search) {
  const next = new URLSearchParams(search).get('next') ?? '';
  if (!next.startsWith('/') || !URL.canParse(next, window.location.origin)) return '/';
  // Parsed the way a browser would, because "//evil.test" and "/\evil.test" lead to another site.
  const { origin, pathname, search: query, hash } = new URL(next, window.location.origin);
  const isInside = origin === window.location.origin && !pathname.startsWith('//');
  return isInside ? pathname + query + hash : '/';
}
