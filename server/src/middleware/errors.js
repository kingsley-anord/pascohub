import { AppError } from '../lib/AppError.js';

export function notFound(req, res, next) {
  next(new AppError('NOT_FOUND', 404, "We can't find that."));
}

function toAppError(error) {
  if (error instanceof AppError) return error;
  // Express itself refuses broken JSON, oversized bodies and broken addresses with a 4xx status.
  if (error.status >= 400 && error.status < 500) {
    return new AppError('VALIDATION_ERROR', 400, "We couldn't read that request.");
  }
  console.error(error);
  return new AppError('SERVER_ERROR', 500, 'Something went wrong on our side. Try again.');
}

/** Turns every failure into the one error shape. */
export function handleError(error, req, res, next) {
  if (res.headersSent) {
    next(error); // the answer has already started, so Express can only close the connection
    return;
  }
  const { code, status, message, fields } = toAppError(error);
  res.status(status).json({ error: { code, message, fields } });
}
