import { validationResult } from 'express-validator';

/**
 * Evaluates express-validator rules and returns a 400 response
 * with the first validation message if any rule failed.
 */
export const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) {
    return next();
  }

  const firstError = errors.array()[0];
  return res.status(400).json({
    success: false,
    data: null,
    message: firstError.msg,
  });
};

