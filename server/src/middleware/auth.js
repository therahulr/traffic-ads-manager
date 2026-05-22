'use strict';

const { createError } = require('./errorHandler');

/**
 * Validates the x-api-key header against the API_KEY env variable.
 * Attach this middleware to any routes that should be protected.
 */
const requireApiKey = (req, _res, next) => {
  const key = req.headers['x-api-key'];
  if (!key || key !== process.env.API_KEY) {
    return next(createError(401, 'Unauthorized: invalid or missing API key'));
  }
  next();
};

module.exports = { requireApiKey };
