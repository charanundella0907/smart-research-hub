import { Router } from 'express';
import { reportController } from '../controllers/reportController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.get('/analytics', reportController.getSummary);
router.get('/my-submissions', authenticate, reportController.getMySubmissions);

export default router;
