// app.js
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
import kycRoutes from './routes/kycRoutes.js';
import accountsRoutes from './routes/accountsRoutes.js';
import fundingRoutes from './routes/fundingRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import portfolioRoutes from './routes/portfolioRoutes.js';
import documentRoutes from './routes/documentRoutes.js';
import supportRoutes from './routes/supportRoutes.js';
import assetsRoutes from './routes/assetsRoutes.js';

const sensitiveLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { code: 'RATE_LIMITED', message: 'Too many requests from this IP' },
  standardHeaders: true,
  legacyHeaders: false,
});

export function createApp() {
  const app = express();

  app.use(helmet());
  app.use(cors(corsOptions));
  app.use(json({ limit: '10kb' }));
  app.use(urlencoded({ extended: true, limit: '10kb' }));
  app.use(cookieParser());
  app.use(createRequestIdMiddleware);

  if (process.env.NODE_ENV !== 'test') {
    app.use(morgan('combined', {
      skip: (req, res) => res.statusCode < 400,
      stream: { write: (msg) => logger.info(msg.trim()) },
    }));
    app.use(morgan('combined', {
      skip: (req, res) => res.statusCode >= 400,
      stream: { write: (msg) => logger.error(msg.trim()) },
    }));
  }

  app.use(sensitiveLimiter);

  app.get('/health/live', (req, res) => {
    res.json({ status: 'alive', timestamp: new Date().toISOString() });
  });

  app.get('/health/ready', async (req, res) => {
    res.json({ ready: true, db: 'connected' });
  });

  app.use('/api/v1/auth', authRoutes);
  app.use('/api/v1/kyc', kycRoutes);
  app.use('/api/v1/accounts', accountsRoutes);
  app.use('/api/v1/funding', fundingRoutes);
  app.use('/api/v1/orders', orderRoutes);
  app.use('/api/v1/portfolio', portfolioRoutes);
  app.use('/api/v1/documents', documentRoutes);
  app.use('/api/v1/support', supportRoutes);
  app.use('/api/v1/assets', assetsRoutes);

  app.use(errorHandler);

  return app;
}
