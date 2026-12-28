import { AppError } from '../lib/AppError.js';
import { readToken } from '../lib/token.js';

/** Lets signed-in people through and sets req.user = { id, role }. */
export function requireAuth(req, res, next) {
  const [scheme, token] = (req.get('Authorization') ?? '').split(' ');
  const user = scheme === 'Bearer' && token ? readToken(token) : null;
  if (!user) throw new AppError('UNAUTHENTICATED', 401, 'Log in to continue.');
  req.user = user;
  next();
}
