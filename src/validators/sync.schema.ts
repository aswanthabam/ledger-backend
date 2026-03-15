import { z } from 'zod';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const uuidSchema = z.string().regex(uuidRegex, 'Must be a valid v4 UUID');

export const syncCheckSchema = z.object({
    lastSyncTimestamp: z.coerce
        .number()
        .int()
        .min(0, 'lastSyncTimestamp must be a non-negative integer'),
});

export const syncPullSchema = z.object({
    categories: z.array(uuidSchema).default([]),
    transactions: z.array(uuidSchema).default([]),
});

const categoryPushItemSchema = z.object({
    uuid: uuidSchema,
    name: z.string().min(1).max(100),
    type: z.enum(['expense', 'asset']),
    icon: z.string().min(1),
    iconType: z.string().min(1),
    theme: z.object({
        bgLight: z.string().min(1),
        bgDark: z.string().min(1),
        fgLight: z.string().min(1),
        fgDark: z.string().min(1),
    }),
    isDefault: z.boolean().optional().default(false),
    isDeleted: z.boolean().optional().default(false),
});

const transactionPushItemSchema = z.object({
    uuid: uuidSchema,
    categoryUuid: uuidSchema,
    type: z.enum(['expense', 'asset']),
    amount: z.number().int().min(0),
    note: z.string().max(500).optional(),
    transactionDate: z.string().datetime(),
    isDeleted: z.boolean().optional().default(false),
});

export const syncPushSchema = z.object({
    categories: z.array(categoryPushItemSchema).default([]),
    transactions: z.array(transactionPushItemSchema).default([]),
});

export type SyncCheckInput = z.infer<typeof syncCheckSchema>;
export type SyncPullInput = z.infer<typeof syncPullSchema>;
export type SyncPushInput = z.infer<typeof syncPushSchema>;
