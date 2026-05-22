'use strict';

const { Server } = require('socket.io');
const ga4 = require('../services/ga4Service');
const logger = require('../utils/logger');

const LIVE_ROOM = 'live';
const BROADCAST_INTERVAL_MS = 5000;

let io = null;
let broadcastTimer = null;

/**
 * Generates a realistic simulated live metric payload for development/demo
 * when GA4 realtime credentials are not available.
 *
 * @returns {{ activeUsers: number, activePages: object[], recentEvents: object[] }}
 */
const generateSimulatedMetrics = () => {
  const pages = ['/home', '/pricing', '/blog', '/docs', '/signup', '/about'];
  const events = ['pageview', 'click', 'scroll', 'form_submit', 'video_play'];
  const sources = ['google', 'direct', 'facebook', 'email'];

  const activePages = pages
    .slice(0, 4 + Math.floor(Math.random() * 3))
    .map((page) => ({ page, activeUsers: 1 + Math.floor(Math.random() * 40) }))
    .sort((a, b) => b.activeUsers - a.activeUsers);

  const activeUsers = activePages.reduce((sum, p) => sum + p.activeUsers, 0);

  const recentEvents = Array.from({ length: 5 }, () => ({
    type: events[Math.floor(Math.random() * events.length)],
    page: pages[Math.floor(Math.random() * pages.length)],
    source: sources[Math.floor(Math.random() * sources.length)],
    timestamp: new Date().toISOString(),
  }));

  return { activeUsers, activePages, recentEvents };
};

/**
 * Fetches live metrics from GA4 if credentials are configured;
 * otherwise falls back to simulated data.
 *
 * @returns {Promise<object>}
 */
const fetchLiveMetrics = async () => {
  if (!process.env.GA4_PROPERTY_ID) {
    return generateSimulatedMetrics();
  }

  try {
    const [activeUsers, activePages] = await Promise.all([
      ga4.getRealtimeActiveUsers(),
      ga4.getRealtimeActivePages(),
    ]);
    return { activeUsers, activePages, recentEvents: [] };
  } catch {
    return generateSimulatedMetrics();
  }
};

/**
 * Initialises Socket.io on the HTTP server, sets up event listeners,
 * and starts the recurring live-metrics broadcast.
 *
 * @param {import('http').Server} httpServer
 */
const initSocket = (httpServer) => {
  io = new Server(httpServer, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:5173',
      methods: ['GET', 'POST'],
    },
    transports: ['websocket', 'polling'],
  });

  io.on('connection', (socket) => {
    logger.info(`Socket connected: ${socket.id}`);

    socket.on('subscribe:live', () => {
      socket.join(LIVE_ROOM);
      logger.info(`Socket ${socket.id} joined room: ${LIVE_ROOM}`);
    });

    socket.on('unsubscribe:live', () => {
      socket.leave(LIVE_ROOM);
    });

    socket.on('disconnect', (reason) => {
      logger.info(`Socket disconnected: ${socket.id} — ${reason}`);
    });
  });

  // Start broadcasting live metrics to all subscribers
  broadcastTimer = setInterval(async () => {
    const roomSize = io.sockets.adapter.rooms.get(LIVE_ROOM)?.size || 0;
    if (roomSize === 0) return; // skip fetch when no one is listening

    try {
      const metrics = await fetchLiveMetrics();
      io.to(LIVE_ROOM).emit('live:metrics', metrics);
    } catch (error) {
      logger.error('Socket broadcast error', { message: error.message });
    }
  }, BROADCAST_INTERVAL_MS);

  logger.info('Socket.io initialised');
};

/**
 * Stops the broadcast timer (useful for graceful shutdown in tests).
 */
const stopSocket = () => {
  if (broadcastTimer) clearInterval(broadcastTimer);
};

module.exports = { initSocket, stopSocket };
