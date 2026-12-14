// server.js
// Entry point for the RetireVault server

import { createApp } from './app.js';
import { initMongo, closeMongo } from './lib/mongodb.js';

const PORT = process.env.PORT || 3000;

async function startServer() {
  try {
    // Initialize MongoDB connection (asserts replica set / transaction support)
    await initMongo();

    const app = createApp();

    app.listen(PORT, () => {
      logger.info(`RetireVault API listening on port ${PORT}`);
      logger.info(`Environment: ${process.env.NODE_ENV || 'development'}`);
      logger.info(`Demo mode: Demonstration only — no real funds.`);
    });

    // Graceful shutdown
    const shutdown = async () => {
      logger.info('SIGTERM received - shutting down gracefully...');
      try {
        await closeMongo();
        process.exit(0);
      } catch (err) {
        logger.error(`Error during shutdown: ${err.message}`);
        process.exit(1);
      }
    };

    process.on('SIGTERM', shutdown);
    process.on('SIGINT', shutdown);
  } catch (err) {
    logger.error(`Failed to start server: ${err.message}`);
    process.exit(1);
  }
}

startServer();
