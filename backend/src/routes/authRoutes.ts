import { Router } from 'express';
import { authController } from '../controllers/authController';
import { authenticate } from '../middleware/authMiddleware';

const router = Router();

router.post('/register', authController.registerInitiate);
router.post('/verify', authController.registerVerify);
router.post('/login', authController.login);
router.get('/me', authenticate, authController.getMe);

export default router;
