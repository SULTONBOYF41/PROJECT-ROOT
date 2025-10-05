import type { ErrorRequestHandler } from 'express';
import { AppError, isAppError } from '../utils/errors';

export const errorHandler: ErrorRequestHandler = (error, _req, res, _next) => {
  const appError = isAppError(error)
    ? error
    : new AppError('Internal server error', 500, process.env.NODE_ENV === 'development' ? error : undefined);

  res.status(appError.statusCode).json({
    success: false,
    message: appError.message,
    details: process.env.NODE_ENV === 'development' ? appError.details ?? error : undefined
  });
};
