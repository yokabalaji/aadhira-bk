import { Router } from "express";
import { listProviders, OperatorActiveProviders } from "../controllers/providers.controller";
const router = Router();

/**
 * @swagger
 * /provider:
 *   get:
 *     summary: List providers
 *     description: Retrieve a list of providers with optional filters. Supports search by `name`, `status`, and `base_url` using the `like` query.
 *     tags: [Providers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: like
 *         schema:
 *           type: string
 *         required: false
 *         description: Case-insensitive search (applies to `name`, `status`, and `base_url`).
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter by provider name.
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive]
 *         required: false
 *         description: Filter by provider status.
 *       - in: query
 *         name: base_url
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter by provider base URL.
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *         required: false
 *         description: Page number for pagination.
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *         required: false
 *         description: Number of results per page.
 *     responses:
 *       200:
 *         description: Successfully retrieved list of providers
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Data retrieved successfully
 *                 data:
 *                   type: array
 *                 count:
 *                   type: integer
 *                   example: 15
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Provider:
 *       type: object
 *       properties:
 *         _id:
 *           type: string
 *           example: 64d09fa6c5e2ab23a6c1b9a3
 *         name:
 *           type: string
 *           example: MRobotics
 *         status:
 *           type: string
 *           enum: [active, inactive]
 *           example: active
 */
router.get("/", listProviders);

/**
 * @swagger
 * /provider/activate/{id}:
 *   put:
 *     summary: Activate operator for a new provider
 *     description: Deactivate the operator under the current provider and activate it under the given provider.
 *     tags: [Providers]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           example: 64d09fa6c5e2ab23a6c1b9a3
 *         description: The operator ID to switch from
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - provider
 *             properties:
 *               provider:
 *                 type: string
 *                 description: The new provider ID
 *                 example: 64d09fa6c5e2ab23a6c1b9b7
 *     responses:
 *       200:
 *         description: Operator successfully activated for the new provider
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Airtel Fastag is activated
 *       400:
 *         description: Invalid request (operator or provider not found)
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       404:
 *         description: Operator or provider not found
 *       500:
 *         description: Internal server error
 */
router.put("/activate/:id", OperatorActiveProviders);

export default router;
