import { Request, Response } from 'express';
import { Transaction } from '../models/Transaction';
import { asyncHandler, AppError } from '../utils/errors';

const now = (): number => Math.floor(Date.now() / 1000);

export const createTransaction = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { uuid, categoryUuid, type, amount, note, transactionDate } = req.body;

    const serverUpdatedAt = now();

    const existing = await Transaction.findOne({ uuid });
    if (existing) {
        throw new AppError('A transaction with this UUID already exists', 409);
    }

    await Transaction.create({
        uuid,
        userId,
        categoryUuid,
        type,
        amount,
        note,
        transactionDate: new Date(transactionDate),
        isDeleted: false,
        serverUpdatedAt,
    });

    res.status(201).json({ status: 'success', serverUpdatedAt });
});

export const updateTransaction = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { uuid } = req.params;
    const { categoryUuid, type, amount, note, transactionDate } = req.body;

    const serverUpdatedAt = now();

    const updateFields: Record<string, unknown> = { serverUpdatedAt };
    if (categoryUuid !== undefined) updateFields.categoryUuid = categoryUuid;
    if (type !== undefined) updateFields.type = type;
    if (amount !== undefined) updateFields.amount = amount;
    if (note !== undefined) updateFields.note = note;
    if (transactionDate !== undefined) updateFields.transactionDate = new Date(transactionDate);

    const result = await Transaction.updateOne(
        { uuid, userId, isDeleted: false },
        { $set: updateFields }
    );

    if (result.matchedCount === 0) {
        throw new AppError('Transaction not found', 404);
    }

    res.status(200).json({ status: 'success', serverUpdatedAt });
});

export const deleteTransaction = asyncHandler(async (req: Request, res: Response) => {
    const userId = req.user!.userId;
    const { uuid } = req.params;

    const serverUpdatedAt = now();

    const result = await Transaction.updateOne(
        { uuid, userId },
        { $set: { isDeleted: true, serverUpdatedAt } }
    );

    if (result.matchedCount === 0) {
        throw new AppError('Transaction not found', 404);
    }

    res.status(200).json({ status: 'success', serverUpdatedAt });
});
