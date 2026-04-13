import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as hospitalController from './hospital.controller';
import { updateHospitalProfileSchema, createBloodRequestSchema } from './hospital.validation';

const router = Router();

router.use(authenticate, authorize('HOSPITAL'));

/**
 * @swagger
 * tags:
 *   name: Hospital
 *   description: Hospital profile and blood request management
 */

/**
 * @swagger
 * /api/v1/hospital/me:
 *   get:
 *     summary: Get hospital profile
 *     tags: [Hospital]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Hospital profile
 */
router.get('/me', hospitalController.getMe);

/**
 * @swagger
 * /api/v1/hospital/me:
 *   put:
 *     summary: Update hospital profile
 *     tags: [Hospital]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/UpdateHospitalProfile'
 *     responses:
 *       200:
 *         description: Profile updated
 */
router.put('/me', validate(updateHospitalProfileSchema), hospitalController.updateMe);

/**
 * @swagger
 * /api/v1/hospital/requests:
 *   post:
 *     summary: Submit a blood request
 *     tags: [Hospital]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/CreateBloodRequest'
 *     responses:
 *       201:
 *         description: Blood request submitted
 *       400:
 *         description: Invalid blood group or quantity
 */
router.post('/requests', validate(createBloodRequestSchema), hospitalController.createRequest);

/**
 * @swagger
 * /api/v1/hospital/requests:
 *   get:
 *     summary: View all blood requests
 *     tags: [Hospital]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of blood requests
 */
router.get('/requests', hospitalController.getRequests);

/**
 * @swagger
 * /api/v1/hospital/requests/{id}/cancel:
 *   post:
 *     summary: Cancel a pending blood request
 *     tags: [Hospital]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Request cancelled
 *       409:
 *         description: Request already approved or rejected
 */
router.post('/requests/:id/cancel', hospitalController.cancelRequest);

export default router;
