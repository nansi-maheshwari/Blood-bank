import { z } from 'zod';
import { VALID_BLOOD_GROUPS } from '../../utils/bloodGroup.util';

// All fields optional — donor can update just their phone, or just their address, etc.
export const updateDonorProfileSchema = z.object({
  name: z.string().min(1).optional(),
  phone: z.string().min(7).optional(),
  bloodGroup: z.enum(VALID_BLOOD_GROUPS as [string, ...string[]], {
    errorMap: () => ({ message: `Must be one of: ${VALID_BLOOD_GROUPS.join(', ')}` }),
  }).optional(),
  dob: z.string().datetime({ offset: true }).optional().nullable(),
  address: z.string().optional().nullable(),
});

export const bookAppointmentSchema = z.object({
  appointmentDateTime: z
    .string()
    .datetime({ offset: true })
    .refine((val) => new Date(val) > new Date(), {
      message: 'Appointment must be in the future',
    }),
});

export type UpdateDonorProfileInput = z.infer<typeof updateDonorProfileSchema>;
export type BookAppointmentInput = z.infer<typeof bookAppointmentSchema>;
