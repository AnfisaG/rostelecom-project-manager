import express from 'express';
import {
  register,
  login,
  verify2FA,
  getMe,
  updateProfile
} from '../controllers/authController.js';
import { authenticateToken } from '../middleware/auth.js';

const router = express.Router();

// Публичные маршруты
router.post('/register', register);
router.post('/login', login);
router.post('/2fa', verify2FA);

// Защищенные маршруты
router.use(authenticateToken);

router.get('/me', getMe);
router.put('/profile', updateProfile);

export default router;