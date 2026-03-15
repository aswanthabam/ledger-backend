import { Router } from 'express';
import {
    createCategory,
    updateCategory,
    deleteCategory,
} from '../controllers/categories.controller';
import { authenticate } from '../middleware/auth';
import { validate } from '../middleware/validate';
import { createCategorySchema, updateCategorySchema } from '../validators/category.schema';

const router = Router();

router.use(authenticate);

router.post('/', validate(createCategorySchema), createCategory);
router.patch('/:uuid', validate(updateCategorySchema), updateCategory);
router.delete('/:uuid', deleteCategory);

export default router;
