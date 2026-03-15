import { Router } from 'express';
import {
    createTransaction,
    updateTransaction,
    deleteTransaction,
} from '../controllers/transactions.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import {
    createTransactionSchema,
    updateTransactionSchema,
} from '../validators/transaction.schema';

const router = Router();

router.use(authenticate);

router.post('/', validate(createTransactionSchema), createTransaction);
router.patch('/:uuid', validate(updateTransactionSchema), updateTransaction);
router.delete('/:uuid', deleteTransaction);

export default router;
