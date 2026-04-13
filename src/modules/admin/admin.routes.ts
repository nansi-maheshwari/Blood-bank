import { Router } from 'express';
import { authenticate } from '../../middleware/auth.middleware';
import { authorize } from '../../middleware/rbac.middleware';
import { validate } from '../../middleware/validate.middleware';
import * as adminController from './admin.controller';
import { rejectRequestSchema, adjustStockSchema } from './admin.validation';

const router = Router();

router.use(authenticate, authorize('ADMIN'));

/**
 * @swagger
 * tags:
 *   name: Admin
 *   description: Blood Bank admin operations
 */

/**
 * @swagger
 * /api/v1/admin/stock:
 *   get:
 *     summary: View current blood stock
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Current blood stock levels
 */
router.get('/stock', adminController.getStock);

/**
 * @swagger
 * /api/v1/admin/stock/movements:
 *   get:
 *     summary: View stock movement audit log
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All stock movements
 */
router.get('/stock/movements', adminController.getStockMovements);

/**
 * @swagger
 * /api/v1/admin/stock/adjust:
 *   post:
 *     summary: Manually adjust blood stock
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/AdjustStock'
 *     responses:
 *       200:
 *         description: Stock adjusted
 *       422:
 *         description: Would result in negative stock
 */
router.post('/stock/adjust', validate(adjustStockSchema), adminController.adjustStock);

/**
 * @swagger
 * /api/v1/admin/requests:
 *   get:
 *     summary: View blood requests (filter by status)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [PENDING, APPROVED, REJECTED, CANCELLED]
 *     responses:
 *       200:
 *         description: List of blood requests
 */
router.get('/requests', adminController.getRequests);

/**
 * @swagger
 * /api/v1/admin/requests/{id}/approve:
 *   post:
 *     summary: Approve a blood request (transactional stock deduction)
 *     tags: [Admin]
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
 *         description: Request approved and stock decremented
 *       422:
 *         description: Insufficient stock
 *       409:
 *         description: Request already decided
 */
router.post('/requests/:id/approve', adminController.approveRequest);

/**
 * @swagger
 * /api/v1/admin/requests/{id}/reject:
 *   post:
 *     summary: Reject a blood request
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RejectRequest'
 *     responses:
 *       200:
 *         description: Request rejected
 */
router.post('/requests/:id/reject', validate(rejectRequestSchema), adminController.rejectRequest);

/**
 * @swagger
 * /api/v1/admin/appointments:
 *   get:
 *     summary: View all appointments (filter by status)
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [SCHEDULED, CANCELLED, COMPLETED]
 *     responses:
 *       200:
 *         description: List of appointments
 */
router.get('/appointments', adminController.getAppointments);

/**
 * @swagger
 * /api/v1/admin/appointments/{id}/complete:
 *   post:
 *     summary: Complete appointment, record donation, increase stock
 *     tags: [Admin]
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
 *         description: Donation recorded and stock increased
 *       409:
 *         description: Appointment not in SCHEDULED status
 */
router.post('/appointments/:id/complete', adminController.completeAppointment);

/**
 * @swagger
 * /api/v1/admin/donors:
 *   get:
 *     summary: View all registered donors
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of donors
 */
router.get('/donors', adminController.getDonors);

/**
 * @swagger
 * /api/v1/admin/hospitals:
 *   get:
 *     summary: View all registered hospitals
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of hospitals
 */
router.get('/hospitals', adminController.getHospitals);

export default router;
