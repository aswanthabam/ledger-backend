import { Request, Response } from 'express';
import { Category } from '../models/Category';
import { asyncHandler, AppError } from '../utils/errors';

const now = (): number => Math.floor(Date.now() / 1000);

export const createCategory = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { uuid, name, type, icon, iconType, theme, isDefault } = req.body;

    const serverUpdatedAt = now();

    const existing = await Category.findOne({ uuid });
    if (existing) {
        throw new AppError('A category with this UUID already exists', 409);
    }

    await Category.create({
        uuid,
        userId,
        name,
        type,
        icon,
        iconType,
        theme,
        isDefault: isDefault ?? false,
        isDeleted: false,
        serverUpdatedAt,
    });

    res.status(201).json({ status: 'success', serverUpdatedAt });
});

export const updateCategory = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { uuid } = req.params;
    const updates = req.body;

    const serverUpdatedAt = now();

    const result = await Category.updateOne(
        { uuid, userId, isDeleted: false },
        { $set: { ...updates, serverUpdatedAt } }
    );

    if (result.matchedCount === 0) {
        throw new AppError('Category not found', 404);
    }

    res.status(200).json({ status: 'success', serverUpdatedAt });
});

export const deleteCategory = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { uuid } = req.params;

    const serverUpdatedAt = now();

    const result = await Category.updateOne(
        { uuid, userId },
        { $set: { isDeleted: true, serverUpdatedAt } }
    );

    if (result.matchedCount === 0) {
        throw new AppError('Category not found', 404);
    }

    res.status(200).json({ status: 'success', serverUpdatedAt });
});
