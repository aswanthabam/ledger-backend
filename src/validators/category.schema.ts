import { z } from 'zod';

const uuidRegex = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const uuidSchema = z.string().regex(uuidRegex, 'Must be a valid v4 UUID');

const themeSchema = z.object({
    bgLight: z.string().min(1),
    bgDark: z.string().min(1),
    fgLight: z.string().min(1),
    fgDark: z.string().min(1),
});

export const createCategorySchema = z.object({
    uuid: uuidSchema,
    name: z.string().min(1).max(100),
    type: z.enum(['expense', 'asset']),
    icon: z.string().min(1),
    iconType: z.string().min(1),
    theme: themeSchema,
    isDefault: z.boolean().optional().default(false),
});

export const updateCategorySchema = z.object({
    name: z.string().min(1).max(100).optional(),
    icon: z.string().min(1).optional(),
    iconType: z.string().min(1).optional(),
    theme: themeSchema.optional(),
});

export type CreateCategoryInput = z.infer<typeof createCategorySchema>;
export type UpdateCategoryInput = z.infer<typeof updateCategorySchema>;
