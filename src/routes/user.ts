import { Router } from 'express';
import { getProfile, updatePreferences } from '../controllers/user.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { updatePreferencesSchema } from '../validators/user.schema';

const router = Router();

router.get('/me', authenticate, getProfile);
router.patch('/me/preferences', authenticate, validate(updatePreferencesSchema), updatePreferences);

export default router;
