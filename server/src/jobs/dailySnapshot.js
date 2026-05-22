'use strict';

const cron = require('node-cron');
const snapshotService = require('../services/snapshotService');
const logsService = require('../services/logsService');
const { yesterday } = require('../utils/dateUtils');
const logger = require('../utils/logger');

/**
 * Runs the daily analytics snapshot job.
 * Fetches yesterday's GA4 data and persists it to the database.
 */
const runSnapshotJob = async () => {
  const date = yesterday();
  logger.info('Daily snapshot job started', { date });

  try {
    const snapshot = await snapshotService.captureSnapshot(date);

    if (snapshot) {
      await logsService.createLog({
        level: 'info',
        category: 'api_sync',
        message: `GA4 daily snapshot completed for ${date}`,
        metadata: { date, totalUsers: snapshot.totalUsers },
      });
      logger.info('Daily snapshot job completed', { date, totalUsers: snapshot.totalUsers });
    } else {
      logger.warn('Daily snapshot job: no data returned from GA4', { date });
    }
  } catch (error) {
    logger.error('Daily snapshot job failed', { date, message: error.message });

    await logsService
      .createLog({
        level: 'error',
        category: 'api_sync',
        message: `GA4 snapshot failed for ${date}: ${error.message}`,
        metadata: { date },
      })
      .catch(() => {}); // don't throw if logging itself fails
  }
};

/**
 * Registers the daily snapshot cron job.
 * Schedule: every day at 01:00 UTC (gives GA4 time to finalise yesterday's data).
 */
const startDailySnapshotJob = () => {
  cron.schedule('0 1 * * *', runSnapshotJob, { timezone: 'UTC' });
  logger.info('Daily snapshot job scheduled at 01:00 UTC');
};

module.exports = { startDailySnapshotJob, runSnapshotJob };
