import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as donorController from './donor.controller';
import { updateDonorProfileSchema, bookAppointmentSchema } from './donor.validation';

const router = Router();

router.use(authenticate, authorize('DONOR'));

/**
 * @swagger
 * tags:
 *   name: Donor
 *   description: Donor profile, appointments, and donation history
 */

/**
 * @swagger
 * /api/v1/donor/me:
 *   get:
 *     summary: Get donor profile
 *     tags: [Donor]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Donor profile
 *       401:
 *         description: Unauthorized
 */
router.get('/me', donorController.getMe);

/**
 * @swagger
 * /api/v1/donor/me:
 *   put:
 *     summary: Update donor profile
 *     tags: [Donor]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateDonorProfile'
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/me', validate(updateDonorProfileSchema), donorController.updateMe);

/**
 * @swagger
 * /api/v1/donor/appointments:
 *   post:
 *     summary: Book a donation appointment
 *     tags: [Donor]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/BookAppointment'
 *     responses:
 *       201:
 *         description: Appointment booked
 *       409:
 *         description: Overlapping appointment or 90-day cooldown active
 */
router.post('/appointments', validate(bookAppointmentSchema), donorController.bookAppointment);

/**
 * @swagger
 * /api/v1/donor/appointments:
 *   get:
 *     summary: List all appointments
 *     tags: [Donor]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of appointments
 */
router.get('/appointments', donorController.getAppointments);

/**
 * @swagger
 * /api/v1/donor/donations:
 *   get:
 *     summary: View donation history
 *     tags: [Donor]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Donation history
 */
router.get('/donations', donorController.getDonations);

export default router;
