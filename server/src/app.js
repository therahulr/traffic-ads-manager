'use strict';

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');

const analyticsRoutes = require('./routes/analyticsRoutes');
const adsRoutes = require('./routes/adsRoutes');
const logsRoutes = require('./routes/logsRoutes');
const { errorHandler } = require('./middleware/errorHandler');

const app = express();

// Security headers
app.use(helmet());

// CORS — allow only the configured client origin
app.use(
  cors({
    origin: process.env.CLIENT_URL || 'http://localhost:5173',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'x-api-key'],
  })
);

app.use(express.json({ limit: '1mb' }));

// Health-check — unauthenticated
app.get('/health', (_req, res) => res.json({ status: 'ok', timestamp: new Date().toISOString() }));

// Versioned API routes
app.use('/api/analytics', analyticsRoutes);
app.use('/api/ads', adsRoutes);
app.use('/api/logs', logsRoutes);

// Central error handler — must be last
app.use(errorHandler);

module.exports = app;
