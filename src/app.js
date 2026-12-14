// app.js
// Express application factory with middleware setup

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

/** Rate limiter for sensitive endpoints */
const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: { code: 'RATE_LIMITED', message: 'Too many requests from this IP, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/** Stricter limiter for auth/OTP/quote creation */
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 20,
  message: { code: 'RATE_LIMITED', message: 'Too many requests, please try again later.' },
  standardHeaders: true,
  legacyHeaders: false,
});

/** Express app factory */
export function createApp() {
  const app = express();

  // --- Security middleware ---
  app.use(helmet());
  app.use(cors(corsOptions));

  // --- Body parsing with size limits ---
  app.use(json({ limit: '10kb' })); // 10kb max for financial JSON bodies
  app.use(urlencoded({ extended: true, limit: '10kb' }));
  app.use(cookieParser());

  // --- Request ID middleware (must be before routes) ---
  app.use(createRequestIdMiddleware);

  // --- Logging ---
  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined', { skip: (req, res) => res.statusCode < 400, stream: { write: (msg) => logger.info(msg.trim()) } }));
    app.use(morgan('combined', { skip: (req, res) => res.statusCode >= 400, stream: { write: (msg) => logger.error(msg.trim()) } }));
  }

  // --- Rate limiting ---
  // Apply IP-level rate limit to all requests
  app.use(sensitiveLimiter);
  // Apply stricter limits on sensitive routes (set per-route)

  // --- Body size limit enforcement ---
  // Already set in json() above, but also at nginx level in prod

  // --- Route registrations ---
  // TODO: Register routes here as we build each phase
  // app.use('/api/v1/auth', authRouter);
  // app.use('/api/v1/accounts', accountsRouter);
  // etc.

  // --- Global error handler (must be after all routes) ---
  app.use(errorHandler);

  // --- Health endpoints ---
  app.get('/health/live', (req, res) => {
    res.json({ status: 'alive', timestamp: new Date().toISOString() });
  });

  app.get('/health/ready', async (req, res) => {
    try {
      const { initMongo } = await import('./lib/mongodb.js');
      const client = await initMongo();
      const db = client.db();
      await db.command('ping');
      res.json({ ready: true, db: 'connected' });
    } catch (err) {
      res.status(503).json({ ready: false, db: 'disconnected', error: err.message });
    }
  });

  return app;
}
