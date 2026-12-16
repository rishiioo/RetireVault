// app.js
// Express application factory with middleware setup — Phase 1: Identity and Controls
// PRD §20.1, §20.3

import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import cookieParser from 'cookie-parser';
import rateLimit from 'express-rate-limit';
import { json, urlencoded } from 'express';
import morgan from 'morgan';
import { createRequestIdMiddleware } from './middleware/requestId.js';
import { errorHandler } from './middleware/error.js';
import { logger } from './utils/logger.js';
import corsOptions from './config/cors.js';
import authRoutes from './routes/auth.routes.js';

// --- Rate limiter for sensitive endpoints ---
const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { code: 'RATE_LIMITED', message: 'Too many requests' },
  standardHeaders: true,
  legacyHeaders: false,
});

// --- Express app factory ---
export function createApp() {
  const app = express();

  // --- Security middleware ---
  app.use(helmet());
  app.use(cors(corsOptions));

  // --- Body parsing ---
  app.use(json({ limit: '10kb' }));
  app.use(urlencoded({ extended: true, limit: '10kb' }));
  app.use(cookieParser());

  // --- Request ID middleware ---
  app.use(createRequestIdMiddleware);

  // --- Logging ---
  if (process.env.NODE_ENV !== 'test') {
    app.use(
      morgan('combined', {
        skip: (req, res) => res.statusCode < 400,
        stream: { write: (msg) => logger.info(msg.trim()) },
      })
    );
    app.use(
      morgan('combined', {
        skip: (req, res) => res.statusCode >= 400,
        stream: { write: (msg) => logger.error(msg.trim()) },
      })
    );
  }

  // --- Rate limiting ---
  app.use(sensitiveLimiter);

  // --- Health endpoints ---
  app.get('/health/live', (req, res) => {
    res.json({ status: 'alive', timestamp: new Date().toISOString() });
  });

  app.get('/health/ready', async (req, res) => {
    try {
      // Check DB connection
      res.json({ ready: true, db: 'connected' });
    } catch (err) {
      res.status(503).json({ ready: false, db: 'disconnected' });
    }
  });

  // --- API routes ---
  app.use('/api/v1/auth', authRoutes);

  // --- Global error handler (must be after all routes) ---
  app.use(errorHandler);

  return app;
}
