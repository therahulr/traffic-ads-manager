'use strict';

const { Router } = require('express');
const { body, param, query } = require('express-validator');
const controller = require('../controllers/logsController');
const { requireApiKey } = require('../middleware/auth');
const { validate } = require('../middleware/validate');

const router = Router();

router.use(requireApiKey);

router.get(
  '/',
  [
    query('level').optional().isIn(['info', 'warn', 'error']),
    query('category').optional().isIn(['user_activity', 'api_sync', 'system_error']),
    query('limit').optional().isInt({ min: 1, max: 200 }),
    query('offset').optional().isInt({ min: 0 }),
  ],
  validate,
  controller.getLogs
);

router.post(
  '/',
  [
    body('level').isIn(['info', 'warn', 'error']).withMessage('level must be info | warn | error'),
    body('category')
      .isIn(['user_activity', 'api_sync', 'system_error'])
      .withMessage('category must be user_activity | api_sync | system_error'),
    body('message').notEmpty().trim().escape().withMessage('message is required'),
    body('metadata').optional().isObject(),
  ],
  validate,
  controller.createLog
);

router.delete(
  '/:id',
  [param('id').isInt({ min: 1 }).withMessage('id must be a positive integer')],
  validate,
  controller.deleteLog
);

module.exports = router;
