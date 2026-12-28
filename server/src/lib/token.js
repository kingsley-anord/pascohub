import jwt from 'jsonwebtoken';

import { env } from '../config/env.js';

const ALGORITHM = 'HS256';

export function createToken({ id, role }) {
  return jwt.sign({ role }, env.JWT_SECRET, {
    subject: id,
    expiresIn: env.JWT_EXPIRES_IN,
    algorithm: ALGORITHM,
  });
}

/** { id, role } from a good token, or null when it is wrong or expired. */
export function readToken(token) {
  try {
    const { sub, role } = jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITHM] });
    return { id: sub, role };
  } catch {
    return null;
  }
}
