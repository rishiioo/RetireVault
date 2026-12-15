// portfolioRoutes.js
import express from 'express';
import { getPortfolio, getPerformance } from '../controllers/portfolioController.js';

const router = express.Router();

router.get('/:id', getPortfolio);
router.get('/:id/performance', getPerformance);

export default router;
