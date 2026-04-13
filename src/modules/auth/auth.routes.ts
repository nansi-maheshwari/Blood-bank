// Auth routes — no token needed here, these are the endpoints to GET a token
import { Router } from 'express';
import * as authController from './auth.controller';
import { validate } from '../../middleware/validate.middleware';
import { registerSchema, loginSchema, refreshSchema } from './auth.validation';

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Auth
 *   description: Authentication endpoints
 */

/**
 * @swagger
 * /api/v1/auth/register:
 *   post:
 *     summary: Register as Donor or Hospital
 *     description: |
 *       Use the **Examples dropdown** (top-right of the request body box) to pick:
 *       - **Register as Donor** — pre-filled donor data, just click Execute
 *       - **Register as Hospital** — pre-filled hospital data, just click Execute
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - $ref: '#/components/schemas/RegisterDonor'
 *               - $ref: '#/components/schemas/RegisterHospital'
 *           examples:
 *             RegisterAsDonor:
 *               summary: "👤 Register as Donor — click Execute directly"
 *               value:
 *                 role: "DONOR"
 *                 name: "Donor"
 *                 email: "donor@test.com"
 *                 password: "Donor@123"
 *                 phone: "+919800000001"
 *                 bloodGroup: "B+"
 *                 dob: "2000-01-01T00:00:00.000Z"
 *                 address: "123 Donor Street"
 *             RegisterAsHospital:
 *               summary: "🏥 Register as Hospital — click Execute directly"
 *               value:
 *                 role: "HOSPITAL"
 *                 hospitalName: "Hospital"
 *                 email: "hospital@test.com"
 *                 password: "Hospital@123"
 *                 licenseId: "LIC-0001"
 *                 address: "456 Hospital Road"
 *                 city: "Mumbai"
 *                 state: "Maharashtra"
 *                 lat: 19.076
 *                 lng: 72.877
 *                 contactPerson: "Dr. Contact"
 *                 contactPhone: "+919800000002"
 *     responses:
 *       201:
 *         description: Registration successful
 *       409:
 *         description: Email already in use
 *       422:
 *         description: Validation failed
 */
router.post('/register', validate(registerSchema), authController.register);

/**
 * @swagger
 * /api/v1/auth/login:
 *   post:
 *     summary: Login and receive JWT tokens
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Login'
 *     responses:
 *       200:
 *         description: Login successful with access and refresh tokens
 *       401:
 *         description: Invalid credentials
 */
router.post('/login', validate(loginSchema), authController.login);

/**
 * @swagger
 * /api/v1/auth/refresh:
 *   post:
 *     summary: Refresh access token using refresh token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshToken'
 *     responses:
 *       200:
 *         description: New access and refresh tokens
 *       401:
 *         description: Invalid or expired refresh token
 */
router.post('/refresh', validate(refreshSchema), authController.refresh);

/**
 * @swagger
 * /api/v1/auth/logout:
 *   post:
 *     summary: Logout and revoke refresh token
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/RefreshToken'
 *     responses:
 *       200:
 *         description: Logged out successfully
 */
router.post('/logout', validate(refreshSchema), authController.logout);

export default router;
