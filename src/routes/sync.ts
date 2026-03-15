import { Router } from 'express';
import { syncCheck, syncPull, syncPush } from '../controllers/sync.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
    syncCheckSchema,
    syncPullSchema,
    syncPushSchema,
} from '../validators/sync.schema';

const router = Router();

router.use(authenticate);

router.get('/check', validate(syncCheckSchema, 'query'), syncCheck);
router.post('/pull', validate(syncPullSchema), syncPull);
router.post('/push', validate(syncPushSchema), syncPush);

export default router;
