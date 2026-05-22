'use strict';

require('dotenv').config();

const http = require('http');
const app = require('./src/app');
const { initSocket } = require('./src/socket/socketHandlers');
const { startDailySnapshotJob } = require('./src/jobs/dailySnapshot');
const logger = require('./src/utils/logger');

const PORT = process.env.PORT || 5000;

const server = http.createServer(app);

initSocket(server);
startDailySnapshotJob();

server.listen(PORT, () => {
  logger.info(`Server running on port ${PORT} [${process.env.NODE_ENV || 'development'}]`);
});

process.on('unhandledRejection', (reason) => {
  logger.error('Unhandled Promise Rejection', { reason: String(reason) });
  process.exit(1);
});

process.on('uncaughtException', (error) => {
  logger.error('Uncaught Exception', { message: error.message, stack: error.stack });
  process.exit(1);
});
