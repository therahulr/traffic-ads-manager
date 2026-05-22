'use strict';

const { PrismaClient } = require('@prisma/client');
const logger = require('../utils/logger');

const prisma = new PrismaClient();

const VALID_LEVELS = ['info', 'warn', 'error'];
const VALID_CATEGORIES = ['user_activity', 'api_sync', 'system_error'];

/**
 * Returns system logs with optional filters.
 * @param {{ level?: string, category?: string, limit?: number, offset?: number }} options
 */
const getLogs = async ({ level, category, limit = 50, offset = 0 } = {}) => {
  try {
    const where = {};
    if (level) where.level = level;
    if (category) where.category = category;

    const [logs, total] = await Promise.all([
      prisma.systemLog.findMany({
        where,
        orderBy: { created_at: 'desc' },
        take: Math.min(limit, 200),
        skip: offset,
      }),
      prisma.systemLog.count({ where }),
    ]);

    const parsed = logs.map((l) => ({
      ...l,
      metadata: l.metadata ? JSON.parse(l.metadata) : null,
    }));
    return { logs: parsed, total };
  } catch (error) {
    logger.error('logsService.getLogs error', { message: error.message });
    throw error;
  }
};

/**
 * Writes a new system log entry.
 * @param {{ level: string, category: string, message: string, metadata?: object }} data
 */
const createLog = async ({ level, category, message, metadata }) => {
  if (!VALID_LEVELS.includes(level)) throw Object.assign(new Error(`Invalid log level: ${level}`), { status: 422 });
  if (!VALID_CATEGORIES.includes(category)) throw Object.assign(new Error(`Invalid log category: ${category}`), { status: 422 });

  try {
    return await prisma.systemLog.create({ data: { level, category, message, metadata: metadata ? JSON.stringify(metadata) : null } });
  } catch (error) {
    logger.error('logsService.createLog error', { message: error.message });
    throw error;
  }
};

/**
 * Deletes a single log entry by ID.
 * @param {number} id
 */
const deleteLog = async (id) => {
  try {
    await prisma.systemLog.delete({ where: { id } });
  } catch (error) {
    if (error.code === 'P2025') {
      const err = new Error(`Log ${id} not found`);
      err.status = 404;
      throw err;
    }
    logger.error('logsService.deleteLog error', { message: error.message });
    throw error;
  }
};

module.exports = { getLogs, createLog, deleteLog };
