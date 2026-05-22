'use strict';

const { BetaAnalyticsDataClient } = require('@google-analytics/data');
const logger = require('../utils/logger');

let _client = null;

/**
 * Returns a lazily-initialised GA4 Data API client authenticated via service account.
 * Credentials are read from the GA4_SERVICE_ACCOUNT_JSON env variable.
 */
const getClient = () => {
  if (!_client) {
    try {
      const credentials = JSON.parse(process.env.GA4_SERVICE_ACCOUNT_JSON || '{}');
      _client = new BetaAnalyticsDataClient({ credentials });
    } catch (err) {
      logger.error('GA4: failed to parse GA4_SERVICE_ACCOUNT_JSON', { message: err.message });
      throw new Error('GA4 service account credentials are invalid or missing.');
    }
  }
  return _client;
};

const propertyId = () => {
  if (!process.env.GA4_PROPERTY_ID) throw new Error('GA4_PROPERTY_ID env variable is not set.');
  return `properties/${process.env.GA4_PROPERTY_ID}`;
};

/**
 * Fetches per-page metrics from GA4 for the given date range.
 * Returns an array of { page, source, sessions, pageViews, bounceRate, avgDuration }.
 *
 * @param {string} startDate  YYYY-MM-DD
 * @param {string} endDate    YYYY-MM-DD
 */
const getPageMetrics = async (startDate, endDate) => {
  try {
    const [response] = await getClient().runReport({
      property: propertyId(),
      dimensions: [{ name: 'pagePath' }, { name: 'sessionSource' }],
      metrics: [
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'bounceRate' },
        { name: 'averageSessionDuration' },
      ],
      dateRanges: [{ startDate, endDate }],
      limit: 100,
    });

    return (response.rows || []).map((row) => ({
      page: row.dimensionValues[0].value,
      source: row.dimensionValues[1].value,
      sessions: parseInt(row.metricValues[0].value, 10),
      pageViews: parseInt(row.metricValues[1].value, 10),
      bounceRate: parseFloat(row.metricValues[2].value),
      avgDuration: parseFloat(row.metricValues[3].value),
    }));
  } catch (error) {
    logger.error('GA4 getPageMetrics error', { message: error.message });
    throw error;
  }
};

/**
 * Fetches user acquisition metrics (source/medium breakdown) from GA4.
 * Returns an array of { source, medium, totalUsers, newUsers, sessions }.
 *
 * @param {string} startDate  YYYY-MM-DD
 * @param {string} endDate    YYYY-MM-DD
 */
const getAcquisitionMetrics = async (startDate, endDate) => {
  try {
    const [response] = await getClient().runReport({
      property: propertyId(),
      dimensions: [{ name: 'sessionSource' }, { name: 'sessionMedium' }],
      metrics: [
        { name: 'totalUsers' },
        { name: 'newUsers' },
        { name: 'sessions' },
      ],
      dateRanges: [{ startDate, endDate }],
      limit: 50,
    });

    return (response.rows || []).map((row) => ({
      source: row.dimensionValues[0].value,
      medium: row.dimensionValues[1].value,
      totalUsers: parseInt(row.metricValues[0].value, 10),
      newUsers: parseInt(row.metricValues[1].value, 10),
      sessions: parseInt(row.metricValues[2].value, 10),
    }));
  } catch (error) {
    logger.error('GA4 getAcquisitionMetrics error', { message: error.message });
    throw error;
  }
};

/**
 * Fetches aggregate daily totals for a single date, used by the snapshot job.
 * Returns null if GA4 has no data for that date yet.
 *
 * @param {string} date  YYYY-MM-DD
 * @returns {Promise<{totalUsers,newUsers,sessions,pageViews,bounceRate,avgDuration}|null>}
 */
const getDailyTotals = async (date) => {
  try {
    const [response] = await getClient().runReport({
      property: propertyId(),
      dimensions: [{ name: 'date' }],
      metrics: [
        { name: 'totalUsers' },
        { name: 'newUsers' },
        { name: 'sessions' },
        { name: 'screenPageViews' },
        { name: 'bounceRate' },
        { name: 'averageSessionDuration' },
      ],
      dateRanges: [{ startDate: date, endDate: date }],
    });

    if (!response.rows?.length) return null;

    const m = response.rows[0].metricValues;
    return {
      totalUsers: parseInt(m[0].value, 10),
      newUsers: parseInt(m[1].value, 10),
      sessions: parseInt(m[2].value, 10),
      pageViews: parseInt(m[3].value, 10),
      bounceRate: parseFloat(m[4].value),
      avgDuration: parseFloat(m[5].value),
    };
  } catch (error) {
    logger.error('GA4 getDailyTotals error', { message: error.message });
    throw error;
  }
};

/**
 * Fetches the current active users count via the GA4 Realtime API.
 * Returns 0 on error to allow graceful degradation.
 *
 * @returns {Promise<number>}
 */
const getRealtimeActiveUsers = async () => {
  try {
    const [response] = await getClient().runRealtimeReport({
      property: propertyId(),
      metrics: [{ name: 'activeUsers' }],
    });
    return parseInt(response.rows?.[0]?.metricValues?.[0]?.value || '0', 10);
  } catch (error) {
    logger.warn('GA4 getRealtimeActiveUsers error — using 0', { message: error.message });
    return 0;
  }
};

/**
 * Fetches the top active pages right now via the GA4 Realtime API.
 * Returns an array of { page, activeUsers }.
 *
 * @returns {Promise<Array<{page: string, activeUsers: number}>>}
 */
const getRealtimeActivePages = async () => {
  try {
    const [response] = await getClient().runRealtimeReport({
      property: propertyId(),
      dimensions: [{ name: 'unifiedScreenName' }],
      metrics: [{ name: 'activeUsers' }],
      limit: 10,
    });

    return (response.rows || []).map((row) => ({
      page: row.dimensionValues[0].value,
      activeUsers: parseInt(row.metricValues[0].value, 10),
    }));
  } catch (error) {
    logger.warn('GA4 getRealtimeActivePages error — returning empty', { message: error.message });
    return [];
  }
};

module.exports = {
  getPageMetrics,
  getAcquisitionMetrics,
  getDailyTotals,
  getRealtimeActiveUsers,
  getRealtimeActivePages,
};
