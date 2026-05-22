'use strict';

const adsService = require('../services/adsService');

/**
 * GET /api/ads
 */
const listCampaigns = async (req, res, next) => {
  try {
    const { status } = req.query;
    const data = await adsService.listCampaigns({ status });
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ads/metrics
 */
const getMetrics = async (_req, res, next) => {
  try {
    const data = await adsService.getAggregateMetrics();
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/ads/:id
 */
const getCampaign = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const data = await adsService.getCampaignById(id);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/ads
 */
const createCampaign = async (req, res, next) => {
  try {
    const data = await adsService.createCampaign(req.body);
    res.status(201).json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * PUT /api/ads/:id
 */
const updateCampaign = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const data = await adsService.updateCampaign(id, req.body);
    res.json({ success: true, data });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/ads/:id
 */
const deleteCampaign = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    await adsService.deleteCampaign(id);
    res.json({ success: true, message: 'Campaign deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { listCampaigns, getMetrics, getCampaign, createCampaign, updateCampaign, deleteCampaign };
