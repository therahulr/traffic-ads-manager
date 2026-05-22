'use strict';

const { PrismaClient } = require('@prisma/client');
const ga4 = require('../services/ga4Service');
const snapshotService = require('../services/snapshotService');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

/**
 * GET /api/analytics/overview
 * Returns high-level metrics for the specified date range.
 * Sourced from local snapshots for speed; falls back gracefully if empty.
 */
const getOverview = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const snapshots = await snapshotService.getSnapshots({ startDate, endDate });

    const totals = snapshots.reduce(
      (acc, s) => ({
        totalUsers: acc.totalUsers + s.totalUsers,
        newUsers: acc.newUsers + s.newUsers,
        sessions: acc.sessions + s.sessions,
        pageViews: acc.pageViews + s.pageViews,
      }),
      { totalUsers: 0, newUsers: 0, sessions: 0, pageViews: 0 }
    );

    const avgBounce =
      snapshots.length > 0
        ? snapshots.reduce((sum, s) => sum + (s.bounceRate || 0), 0) / snapshots.length
        : 0;

    const avgDuration =
      snapshots.length > 0
        ? snapshots.reduce((sum, s) => sum + (s.avgDuration || 0), 0) / snapshots.length
        : 0;

    res.json({ success: true, data: { ...totals, avgBounceRate: avgBounce, avgDuration } });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/pages
 * Returns per-page metrics from GA4 or from stored traffic logs.
 */
const getPages = async (req, res, next) => {
  try {
    const { startDate = '30daysAgo', endDate = 'today', source } = req.query;

    // Prefer GA4 when configured; fall back to local traffic logs
    if (process.env.GA4_PROPERTY_ID) {
      const rows = await ga4.getPageMetrics(startDate, endDate);
      const filtered = source ? rows.filter((r) => r.source === source) : rows;
      return res.json({ success: true, data: filtered });
    }

    const where = {};
    if (source) where.source = source;
    const logs = await prisma.trafficLog.findMany({
      where,
      orderBy: { pageViews: 'desc' },
      take: 100,
    });
    res.json({ success: true, data: logs });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/acquisition
 * Returns traffic source/medium breakdown.
 */
const getAcquisition = async (req, res, next) => {
  try {
    const { startDate = '30daysAgo', endDate = 'today' } = req.query;

    if (process.env.GA4_PROPERTY_ID) {
      const rows = await ga4.getAcquisitionMetrics(startDate, endDate);
      return res.json({ success: true, data: rows });
    }

    // Aggregate from local traffic logs
    const results = await prisma.trafficLog.groupBy({
      by: ['source', 'medium'],
      _sum: { sessions: true, pageViews: true },
      orderBy: { _sum: { sessions: 'desc' } },
    });

    const data = results.map((r) => ({
      source: r.source,
      medium: r.medium,
      sessions: r._sum.sessions,
      pageViews: r._sum.pageViews,
    }));

    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/analytics/snapshots
 * Returns stored daily analytics snapshots.
 */
const getSnapshots = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;
    const data = await snapshotService.getSnapshots({ startDate, endDate });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/analytics/snapshots/sync
 * Manually triggers a GA4 snapshot capture for a given date.
 */
const syncSnapshot = async (req, res, next) => {
  try {
    const { date } = req.body;
    const snapshot = await snapshotService.captureSnapshot(date);
    res.json({ success: true, data: snapshot });
  } catch (error) {
    next(error);
  }
};

module.exports = { getOverview, getPages, getAcquisition, getSnapshots, syncSnapshot };
