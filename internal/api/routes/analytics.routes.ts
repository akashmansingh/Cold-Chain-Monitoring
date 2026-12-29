import { Router } from 'express';
import { analyticsHistory, RANGES, type Range } from '../services/analytics.service.js';

export const analyticsRouter = Router();
analyticsRouter.get('/', async (req, res, next) => {
  const range = String(req.query.range ?? '24h');
  if (!Object.hasOwn(RANGES, range)) return res.status(400).json({ error: 'range must be 24h, 7d or 30d' });
  try {
    res.json(await analyticsHistory(range as Range));
  } catch (error) {
    next(error);
  }
});
