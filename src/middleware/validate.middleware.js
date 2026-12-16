// validate.middleware.js
import { validationResult } from 'express-validator';
import { AppError } from './error.js';

export const validate = (validations) => {
  return async (req, res, next) => {
    await Promise.all(validations.map((validation) => validation.run(req)));

    const errors = validationResult(req);
    if (errors.isEmpty()) {
      return next();
    }

    const details = errors.array().map((err) => ({
      field: err.param,
      message: err.msg,
      value: err.value,
    }));

    next(new AppError('VALIDATION_ERROR', 400, 'Invalid request parameters', { details }));
  };
};
