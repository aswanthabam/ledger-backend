import { z } from 'zod';

export const updatePreferencesSchema = z.object({
    preferences: z.object({
        currency: z
            .string()
            .length(3, 'Currency code must be exactly 3 characters')
            .regex(/^[A-Z]{3}$/, 'Currency must be a valid 3-letter uppercase ISO code'),
    }),
});

export type UpdatePreferencesInput = z.infer<typeof updatePreferencesSchema>;
