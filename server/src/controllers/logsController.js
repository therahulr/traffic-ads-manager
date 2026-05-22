'use strict';

const logsService = require('../services/logsService');

/**
 * GET /api/logs
 */
const getLogs = async (req, res, next) => {
  try {
    const { level, category, limit = '50', offset = '0' } = req.query;
    const { logs, total } = await logsService.getLogs({
      level,
      category,
      limit: parseInt(limit, 10),
      offset: parseInt(offset, 10),
    });
    res.json({ success: true, data: logs, total });
  } catch (error) {
    next(error);
  }
};

/**
 * POST /api/logs
 */
const createLog = async (req, res, next) => {
  try {
    const { level, category, message, metadata } = req.body;
    const log = await logsService.createLog({ level, category, message, metadata });
    res.status(201).json({ success: true, data: log });
  } catch (error) {
    next(error);
  }
};

/**
 * DELETE /api/logs/:id
 */
const deleteLog = async (req, res, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    await logsService.deleteLog(id);
    res.json({ success: true, message: 'Log deleted' });
  } catch (error) {
    next(error);
  }
};

module.exports = { getLogs, createLog, deleteLog };
