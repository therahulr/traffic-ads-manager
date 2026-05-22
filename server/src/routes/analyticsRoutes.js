'use strict';

const { Router } = require('express');
const { query, body } = require('express-validator');
const controller = require('../controllers/analyticsController');
const { requireApiKey } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

router.use(requireApiKey);

router.get(
  '/overview',
  [
    query('startDate').optional().isISO8601().withMessage('startDate must be YYYY-MM-DD'),
    query('endDate').optional().isISO8601().withMessage('endDate must be YYYY-MM-DD'),
  ],
  validate,
  controller.getOverview
);

router.get(
  '/pages',
  [
    query('startDate').optional().isString(),
    query('endDate').optional().isString(),
    query('source').optional().isString().trim().escape(),
  ],
  validate,
  controller.getPages
);

router.get(
  '/acquisition',
  [
    query('startDate').optional().isString(),
    query('endDate').optional().isString(),
  ],
  validate,
  controller.getAcquisition
);

router.get(
  '/snapshots',
  [
    query('startDate').optional().isISO8601(),
    query('endDate').optional().isISO8601(),
  ],
  validate,
  controller.getSnapshots
);

router.post(
  '/snapshots/sync',
  [body('date').isISO8601().withMessage('date must be YYYY-MM-DD')],
  validate,
  controller.syncSnapshot
);

module.exports = router;
