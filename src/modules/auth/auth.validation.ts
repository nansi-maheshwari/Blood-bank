import { z } from 'zod';
import { VALID_BLOOD_GROUPS } from '../../utils/bloodGroup.util';

const passwordSchema = z
  .string()
  .min(8, 'Password must be at least 8 characters')
  .regex(/[A-Z]/, 'Password must contain at least one uppercase letter')
  .regex(/[0-9]/, 'Password must contain at least one number');

export const registerDonorSchema = z.object({
  role: z.literal('DONOR'),
  email: z.string().email('Invalid email'),
  password: passwordSchema,
  name: z.string().min(1, 'Name is required'),
  phone: z.string().min(7, 'Phone is required'),
  bloodGroup: z.enum(VALID_BLOOD_GROUPS as [string, ...string[]], {
    errorMap: () => ({ message: `Blood group must be one of: ${VALID_BLOOD_GROUPS.join(', ')}` }),
  }),
  dob: z.string().datetime({ offset: true }).optional().nullable(),
  address: z.string().optional().nullable(),
});

export const registerHospitalSchema = z.object({
  role: z.literal('HOSPITAL'),
  email: z.string().email('Invalid email'),
  password: passwordSchema,
  hospitalName: z.string().min(1, 'Hospital name is required'),
  licenseId: z.string().min(1, 'License ID is required'),
  address: z.string().min(1, 'Address is required'),
  city: z.string().min(1, 'City is required'),
  state: z.string().min(1, 'State is required'),
  lat: z.number().optional().nullable(),
  lng: z.number().optional().nullable(),
  contactPerson: z.string().min(1, 'Contact person is required'),
  contactPhone: z.string().min(7, 'Contact phone is required'),
});

export const registerSchema = z.discriminatedUnion('role', [
  registerDonorSchema,
  registerHospitalSchema,
]);

export const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password is required'),
});

export const refreshSchema = z.object({
  refreshToken: z.string().min(1, 'Refresh token is required'),
});

export type RegisterDonorInput    = z.infer<typeof registerDonorSchema>;
export type RegisterHospitalInput = z.infer<typeof registerHospitalSchema>;
export type LoginInput            = z.infer<typeof loginSchema>;
export type RefreshInput          = z.infer<typeof refreshSchema>;
