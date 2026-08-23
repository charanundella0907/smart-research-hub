import { Request, Response } from 'express';
import { reportService } from '../services/reportService';
import { AuthRequest } from '../middleware/authMiddleware';
import { submissionsStore } from '../data/mockStore';

export const reportController = {
  async getSummary(req: Request, res: Response) {
    const data = reportService.getSystemAnalytics();
    res.json(data);
  },

  async getMySubmissions(req: AuthRequest, res: Response) {
    if (!req.user) return res.status(401).json({ message: 'Unauthorized' });
    const submission = submissionsStore[req.user.id];
    res.json(submission || null);
  },
};
