'use strict';

const { validationResult } = require('express-validator');
const { createError } = require('./errorHandler');

/**
 * Reads express-validator results and forwards a 422 error if any violations exist.
 * Place this after the validation chain in a route definition.
 */
const validate = (req, _res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    const message = errors
      .array()
      .map((e) => `${e.path}: ${e.msg}`)
      .join('; ');
    return next(createError(422, message));
  }
  next();
};

module.exports = { validate };
