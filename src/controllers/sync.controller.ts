import { Request, Response } from 'express';
import { Category } from '../models/Category';
import { Transaction } from '../models/Transaction';
import { asyncHandler } from '../utils/errors';
import mongoose from 'mongoose';

const now = (): number => Math.floor(Date.now() / 1000);

export const syncCheck = asyncHandler(async (req: Request, res: Response) => {
    const userId = new mongoose.Types.ObjectId(req.user!.userId);
    const lastSyncTimestamp = Number(req.query.lastSyncTimestamp ?? 0);

    const [categories, transactions] = await Promise.all([
        Category.find(
            { userId, serverUpdatedAt: { $gt: lastSyncTimestamp } },
            { uuid: 1, _id: 0 }
        ).lean(),
        Transaction.find(
            { userId, serverUpdatedAt: { $gt: lastSyncTimestamp } },
            { uuid: 1, _id: 0 }
        ).lean(),
    ]);

    res.status(200).json({
        newSyncTimestamp: now(),
        categories: categories.map((c) => c.uuid),
        transactions: transactions.map((t) => t.uuid),
    });
});

export const syncPull = asyncHandler(async (req: Request, res: Response) => {
    const userId = new mongoose.Types.ObjectId(req.user!.userId);
    const { categories: categoryUuids = [], transactions: transactionUuids = [] } = req.body;

    const [categories, transactions] = await Promise.all([
        categoryUuids.length > 0
            ? Category.find({ uuid: { $in: categoryUuids }, userId }).lean()
            : Promise.resolve([]),
        transactionUuids.length > 0
            ? Transaction.find({ uuid: { $in: transactionUuids }, userId }).lean()
            : Promise.resolve([]),
    ]);

    res.status(200).json({ categories, transactions });
});

export const syncPush = asyncHandler(async (req: Request, res: Response) => {
    const userId = new mongoose.Types.ObjectId(req.user!.userId);
    const { categories = [], transactions = [] } = req.body;
    const serverUpdatedAt = now();

    const categoryOps = categories.map(
        (cat: {
            uuid: string;
            name: string;
            type: string;
            icon: string;
            iconType: string;
            theme: object;
            isDefault?: boolean;
            isDeleted?: boolean;
        }) => ({
            updateOne: {
                filter: { uuid: cat.uuid, userId },
                update: {
                    $set: {
                        ...cat,
                        userId,
                        // Client-supplied serverUpdatedAt is intentionally overwritten
                        serverUpdatedAt,
                    },
                },
                upsert: true,
            },
        })
    );

    const transactionOps = transactions.map(
        (tx: {
            uuid: string;
            categoryUuid: string;
            type: string;
            amount: number;
            note?: string;
            transactionDate: string;
            isDeleted?: boolean;
        }) => ({
            updateOne: {
                filter: { uuid: tx.uuid, userId },
                update: {
                    $set: {
                        ...tx,
                        userId,
                        transactionDate: new Date(tx.transactionDate),
                        // Client-supplied serverUpdatedAt is intentionally overwritten
                        serverUpdatedAt,
                    },
                },
                upsert: true,
            },
        })
    );

    await Promise.all([
        categoryOps.length > 0 ? Category.bulkWrite(categoryOps) : Promise.resolve(),
        transactionOps.length > 0 ? Transaction.bulkWrite(transactionOps) : Promise.resolve(),
    ]);

    res.status(200).json({ status: 'success', newSyncTimestamp: serverUpdatedAt });
});
