'use strict';

const { Router } = require('express');
const { body, param, query } = require('express-validator');
const controller = require('../controllers/adsController');
const { requireApiKey } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

router.use(requireApiKey);

router.get(
  '/',
  [query('status').optional().isIn(['active', 'paused', 'ended']).withMessage('Invalid status value')],
  validate,
  controller.listCampaigns
);

router.get('/metrics', controller.getMetrics);

router.get(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('id must be a positive integer')],
  validate,
  controller.getCampaign
);

router.post(
  '/',
  [
    body('name').notEmpty().trim().escape().withMessage('name is required'),
    body('source').notEmpty().trim().escape().withMessage('source is required'),
    body('medium').notEmpty().trim().escape().withMessage('medium is required'),
    body('clicks').optional().isInt({ min: 0 }),
    body('impressions').optional().isInt({ min: 0 }),
    body('conversions').optional().isInt({ min: 0 }),
    body('cost').optional().isFloat({ min: 0 }),
    body('revenue').optional().isFloat({ min: 0 }),
    body('status').optional().isIn(['active', 'paused', 'ended']),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
  ],
  validate,
  controller.createCampaign
);

router.put(
  '/:id',
  [
    param('id').isInt({ min: 1 }),
    body('name').optional().trim().escape(),
    body('source').optional().trim().escape(),
    body('medium').optional().trim().escape(),
    body('clicks').optional().isInt({ min: 0 }),
    body('impressions').optional().isInt({ min: 0 }),
    body('conversions').optional().isInt({ min: 0 }),
    body('cost').optional().isFloat({ min: 0 }),
    body('revenue').optional().isFloat({ min: 0 }),
    body('status').optional().isIn(['active', 'paused', 'ended']),
    body('startDate').optional().isISO8601(),
    body('endDate').optional().isISO8601(),
  ],
  validate,
  controller.updateCampaign
);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('id must be a positive integer')],
  validate,
  controller.deleteCampaign
);

module.exports = router;
