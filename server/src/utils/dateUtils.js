'use strict';

/**
 * Shared date helpers used across services and controllers.
 */

/**
 * Returns a date string formatted as YYYY-MM-DD.
 * @param {Date} date
 * @returns {string}
 */
const formatDate = (date) => date.toISOString().split('T')[0];

/**
 * Returns a new Date offset by `days` relative to `date`.
 * @param {Date} date
 * @param {number} days  Negative to go back in time.
 * @returns {Date}
 */
const subtractDays = (date, days) => {
  const result = new Date(date);
  result.setDate(result.getDate() - days);
  return result;
};

/**
 * Returns yesterday's date as a YYYY-MM-DD string.
 * @returns {string}
 */
const yesterday = () => formatDate(subtractDays(new Date(), 1));

module.exports = { formatDate, subtractDays, yesterday };
