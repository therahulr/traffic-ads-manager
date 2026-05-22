'use strict';

const { PrismaClient } = require('@prisma/client');
const ga4 = require('./ga4Service');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

/**
 * Fetches yesterday's GA4 data and upserts it into the analytics_snapshots table.
 * Called by the daily cron job and can also be triggered manually via an API route.
 *
 * @param {string} date  YYYY-MM-DD (defaults to yesterday)
 * @returns {Promise<object>}  The created/updated snapshot record.
 */
const captureSnapshot = async (date) => {
  try {
    const totals = await ga4.getDailyTotals(date);

    if (!totals) {
      logger.warn('snapshotService: no GA4 data for date', { date });
      return null;
    }

    // Fetch top pages and sources for richer snapshot data
    const [pageRows, sourceRows] = await Promise.all([
      ga4.getPageMetrics(date, date),
      ga4.getAcquisitionMetrics(date, date),
    ]);

    const topPages = pageRows
      .sort((a, b) => b.pageViews - a.pageViews)
      .slice(0, 10)
      .map(({ page, pageViews }) => ({ page, views: pageViews }));

    const topSources = sourceRows
      .sort((a, b) => b.sessions - a.sessions)
      .slice(0, 10)
      .map(({ source, sessions }) => ({ source, sessions }));

    const snapshot = await prisma.analyticsSnapshot.upsert({
      where: { date: new Date(date) },
      update: { ...totals, topPages: JSON.stringify(topPages), topSources: JSON.stringify(topSources) },
      create: { date: new Date(date), ...totals, topPages: JSON.stringify(topPages), topSources: JSON.stringify(topSources) },
    });

    logger.info('snapshotService: snapshot saved', { date, totalUsers: totals.totalUsers });
    return snapshot;
  } catch (error) {
    logger.error('snapshotService.captureSnapshot error', { date, message: error.message });
    throw error;
  }
};

/**
 * Returns stored analytics snapshots within a date range.
 * Falls back to all snapshots if no range is specified.
 *
 * @param {{ startDate?: string, endDate?: string }} options
 * @returns {Promise<object[]>}
 */
const getSnapshots = async ({ startDate, endDate } = {}) => {
  try {
    const where = {};
    if (startDate || endDate) {
      where.date = {};
      if (startDate) where.date.gte = new Date(startDate);
      if (endDate) where.date.lte = new Date(endDate);
    }

    const rows = await prisma.analyticsSnapshot.findMany({
      where,
      orderBy: { date: 'asc' },
    });
    return rows.map((r) => ({
      ...r,
      topPages:   r.topPages   ? JSON.parse(r.topPages)   : [],
      topSources: r.topSources ? JSON.parse(r.topSources) : [],
    }));
  } catch (error) {
    logger.error('snapshotService.getSnapshots error', { message: error.message });
    throw error;
  }
};

module.exports = { captureSnapshot, getSnapshots };
