import { z } from 'zod';
import { VALID_BLOOD_GROUPS } from '../../utils/bloodGroup.util';

export const rejectRequestSchema = z.object({
  reason: z.string().min(1).optional(),
});

export const adjustStockSchema = z.object({
  bloodGroup: z.enum(VALID_BLOOD_GROUPS as [string, ...string[]], {
    errorMap: () => ({ message: `Must be one of: ${VALID_BLOOD_GROUPS.join(', ')}` }),
  }),
  unitsDelta: z.number().int().refine((n) => n !== 0, { message: 'unitsDelta cannot be zero' }),
  reason: z.string().optional(),
});

export type RejectRequestInput = z.infer<typeof rejectRequestSchema>;
export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
