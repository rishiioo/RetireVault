// portfolioController.js
import { portfolioService } from '../services/portfolioService.js';

export const getPortfolio = async (req, res) => {
  const result = await portfolioService.getPortfolio(req.params.id);
  res.json({ code: 'PORTFOLIO', data: result });
};

export const getPerformance = async (req, res) => {
  const result = await portfolioService.getPerformance(req.params.id, req.query.range);
  res.json({ code: 'PERFORMANCE', data: result });
};
