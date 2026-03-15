import { z } from 'zod';

export const verifyAuthSchema = z.object({
    googleToken: z.string().min(1, 'Google token is required'),
    deviceToken: z.string().optional(),
    deviceInfo: z.string().min(1, 'Device info is required'),
});

export type VerifyAuthInput = z.infer<typeof verifyAuthSchema>;
