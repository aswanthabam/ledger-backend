import { z } from 'zod';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const uuidSchema = z.string().regex(uuidRegex, 'Must be a valid v4 UUID');

export const createTransactionSchema = z.object({
    uuid: uuidSchema,
    categoryUuid: uuidSchema,
    type: z.enum(['expense', 'asset']),
    amount: z.number().int('Amount must be an integer (cents)').min(0),
    note: z.string().max(500).optional(),
    transactionDate: z.string().datetime({ message: 'Must be a valid ISO 8601 date' }),
});

export const updateTransactionSchema = z.object({
    categoryUuid: uuidSchema.optional(),
    type: z.enum(['expense', 'asset']).optional(),
    amount: z.number().int().min(0).optional(),
    note: z.string().max(500).optional(),
    transactionDate: z.string().datetime().optional(),
});

export type CreateTransactionInput = z.infer<typeof createTransactionSchema>;
export type UpdateTransactionInput = z.infer<typeof updateTransactionSchema>;
