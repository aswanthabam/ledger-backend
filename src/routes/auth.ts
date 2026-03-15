import { Router } from 'express';
import { verifyAuth, logout } from '../controllers/auth.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { verifyAuthSchema } from '../validators/auth.schema';

const router = Router();

router.post('/verify', validate(verifyAuthSchema), verifyAuth);
router.post('/logout', authenticate, logout);

export default router;
