import { z } from 'zod';
import { VALID_BLOOD_GROUPS } from '../../utils/bloodGroup.util';

export const updateHospitalProfileSchema = z.object({
  hospitalName: z.string().min(1).optional(),
  address: z.string().min(1).optional(),
  city: z.string().min(1).optional(),
  state: z.string().min(1).optional(),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
  contactPerson: z.string().min(1).optional(),
  contactPhone: z.string().min(7).optional(),
});

export const createBloodRequestSchema = z.object({
  bloodGroup: z.enum(VALID_BLOOD_GROUPS as [string, ...string[]], {
    errorMap: () => ({ message: `Must be one of: ${VALID_BLOOD_GROUPS.join(', ')}` }),
  }),
  unitsRequested: z
    .number()
    .int('Units must be a whole number')
    .positive('Units must be greater than 0'),
  priority: z.enum(['NORMAL', 'URGENT']).default('NORMAL'),
  notes: z.string().optional().nullable(),
});

export type UpdateHospitalProfileInput = z.infer<typeof updateHospitalProfileSchema>;
export type CreateBloodRequestInput = z.infer<typeof createBloodRequestSchema>;
