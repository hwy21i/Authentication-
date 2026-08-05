import { Router } from 'express';
import { me, resendVerification, signin, signout, signup, verifyEmail } from '../controllers/authController.js';
import { protect } from '../middleware/auth.js';

const router = Router();
router.post('/signup', signup);
router.post('/signin', signin);
router.post('/verify-email', verifyEmail);
router.post('/resend-verification', resendVerification);
router.post('/signout', protect, signout);
router.get('/me', protect, me);
export default router;
