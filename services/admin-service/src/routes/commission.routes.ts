import { Router } from "express";
import {
  CreateCommission,
  DeleteCommission,
  ListCommissions,
  UpdateCommission,
} from "../controllers/commission.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: Commissions
 *   description: API for managing operator/provider commissions
 */

/**
 * @swagger
 * /commission:
 *   get:
 *     summary: List all commissions
 *     description: Fetch commissions with optional filters via query parameters.
 *     tags: [Commissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: admin_id
 *         schema:
 *           type: string
 *         description: Filter by admin ID
 *       - in: query
 *         name: operator_id
 *         schema:
 *           type: string
 *         description: Filter by operator ID
 *       - in: query
 *         name: provider_id
 *         schema:
 *           type: string
 *         description: Filter by provider ID
 *       - in: query
 *         name: category_id
 *         schema:
 *           type: string
 *         description: Filter by category ID
 *     responses:
 *       200:
 *         description: Successfully retrieved commission list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Data fetched successfully"
 *                 data:
 *                   type: array
 *                 count:
 *                   type: integer
 *                   example: 5
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */

/**
 * @swagger
 * /commission:
 *   post:
 *     summary: Create commission(s)
 *     description: Create a new commission entry or bulk commissions if an array is passed.
 *     tags: [Commissions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - $ref: '#/components/schemas/Commission'
 *               - type: array
 *     responses:
 *       200:
 *         description: Commission(s) created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Commission has been created for admin"
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed creating commission for admin user
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     Commission:
 *       type: object
 *       required:
 *         - admin_id
 *         - operator_id
 *         - provider_id
 *         - category_id
 *         - admin_commission
 *         - super_admin_commission
 *         - total_commission
 *         - commission_type
 *       properties:
 *         admin_id:
 *           type: string
 *           example: "66c468ccf7b32793282cb10d"
 *         operator_id:
 *           type: string
 *           example: "66c468ccf7b32793282cb111"
 *         provider_id:
 *           type: string
 *           example: "66c468ccf7b32793282cb112"
 *         category_id:
 *           type: string
 *           example: "66c468ccf7b32793282cb113"
 *         admin_commission:
 *           type: number
 *           example: 5
 *         super_admin_commission:
 *           type: number
 *           example: 2
 *         total_commission:
 *           type: number
 *           example: 7
 *         commission_type:
 *           type: string
 *           enum: [flat, percentage]
 *           example: "percentage"
 */
router.route("/").post(authMiddleware, CreateCommission).get(authMiddleware, ListCommissions);

/**
 * @swagger
 * /commission/{id}:
 *   put:
 *     summary: Update commission
 *     description: Update an existing commission by ID.
 *     tags: [Commissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Commission ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *     responses:
 *       200:
 *         description: Commission updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Commission has been updated successfully"
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Commission not found
 *       500:
 *         description: Failed to update commission
 *
 *   delete:
 *     summary: Delete commission
 *     description: Delete a commission by ID.
 *     tags: [Commissions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: Commission ID
 *     responses:
 *       200:
 *         description: Commission deleted successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Commission has been deleted successfully"
 *       401:
 *         description: Unauthorized
 *       404:
 *         description: Commission not found
 *       500:
 *         description: Failed to delete commission
 */
router.route("/:id").put(authMiddleware, UpdateCommission).delete(authMiddleware, DeleteCommission);

export default router;
