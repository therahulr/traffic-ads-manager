'use strict';

const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

/**
 * Returns all ad campaigns, optionally filtered by status.
 * @param {{ status?: string }} filters
 */
const listCampaigns = async ({ status } = {}) => {
  try {
    return await prisma.adCampaign.findMany({
      where: status ? { status } : undefined,
      orderBy: { created_at: 'desc' },
    });
  } catch (error) {
    logger.error('adsService.listCampaigns error', { message: error.message });
    throw error;
  }
};

/**
 * Returns a single campaign by ID, throws 404 if not found.
 * @param {number} id
 */
const getCampaignById = async (id) => {
  try {
    const campaign = await prisma.adCampaign.findUnique({ where: { id } });
    if (!campaign) {
      const err = new Error(`Campaign ${id} not found`);
      err.status = 404;
      throw err;
    }
    return campaign;
  } catch (error) {
    logger.error('adsService.getCampaignById error', { message: error.message });
    throw error;
  }
};

/**
 * Creates a new ad campaign record.
 * @param {object} data
 */
const createCampaign = async (data) => {
  try {
    return await prisma.adCampaign.create({ data });
  } catch (error) {
    logger.error('adsService.createCampaign error', { message: error.message });
    throw error;
  }
};

/**
 * Updates an existing campaign. Returns the updated record.
 * @param {number} id
 * @param {object} data
 */
const updateCampaign = async (id, data) => {
  try {
    return await prisma.adCampaign.update({ where: { id }, data });
  } catch (error) {
    if (error.code === 'P2025') {
      const err = new Error(`Campaign ${id} not found`);
      err.status = 404;
      throw err;
    }
    logger.error('adsService.updateCampaign error', { message: error.message });
    throw error;
  }
};

/**
 * Deletes a campaign by ID.
 * @param {number} id
 */
const deleteCampaign = async (id) => {
  try {
    await prisma.adCampaign.delete({ where: { id } });
  } catch (error) {
    if (error.code === 'P2025') {
      const err = new Error(`Campaign ${id} not found`);
      err.status = 404;
      throw err;
    }
    logger.error('adsService.deleteCampaign error', { message: error.message });
    throw error;
  }
};

/**
 * Returns aggregate ROI metrics across all active/paused campaigns.
 * @returns {{ totalClicks, totalImpressions, totalConversions, totalCost, totalRevenue, roi }}
 */
const getAggregateMetrics = async () => {
  try {
    const result = await prisma.adCampaign.aggregate({
      _sum: {
        clicks: true,
        impressions: true,
        conversions: true,
        cost: true,
        revenue: true,
      },
    });

    const cost = result._sum.cost || 0;
    const revenue = result._sum.revenue || 0;
    const roi = cost > 0 ? (((revenue - cost) / cost) * 100).toFixed(2) : null;

    return {
      totalClicks: result._sum.clicks || 0,
      totalImpressions: result._sum.impressions || 0,
      totalConversions: result._sum.conversions || 0,
      totalCost: cost,
      totalRevenue: revenue,
      roi,
    };
  } catch (error) {
    logger.error('adsService.getAggregateMetrics error', { message: error.message });
    throw error;
  }
};

module.exports = {
  listCampaigns,
  getCampaignById,
  createCampaign,
  updateCampaign,
  deleteCampaign,
  getAggregateMetrics,
};
