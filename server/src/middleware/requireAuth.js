import { AppError } from '../lib/AppError.js';
import { readToken } from '../lib/token.js';

function readUser(req) {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  return scheme === 'Bearer' && token ? readToken(token) : null;
}

/** Lets signed-in people through and sets req.user = { id, role }. */
export function requireAuth(req, res, next) {
  req.user = readUser(req);
  if (!req.user) throw new AppError('UNAUTHENTICATED', 401, 'Log in to continue.');
  next();
}

/** Lets everyone through. req.user is null for guests, and for a wrong or expired token. */
export function optionalAuth(req, res, next) {
  req.user = readUser(req);
  next();
}
