import { Router } from "express";
import { createDistrict, listDistrict } from "../controllers/location.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";

const router = Router();

/**
 * @swagger
 * tags:
 *   name: District
 *   description: API for managing district
 */

/**
 * @swagger
 * /location/district:
 *   get:
 *     summary: List all Districts
 *     description: Fetch all district with optional filters via query parameters.
 *     tags: [State]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: district
 *         schema:
 *           type: string
 *         description: Filter by district name (case-insensitive partial match)
 *       - in: query
 *         name: district_id
 *         schema:
 *           type: string
 *         description: Filter by district_id (exact match)
 *       - in: query
 *         name: state_id
 *         schema:
 *           type: string
 *         description: Filter by state_id (exact match)
 *     responses:
 *       200:
 *         description: Successfully retrieved district list
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "States fetched successfully"
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/State'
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
 * /location/district:
 *   post:
 *     summary: Create a new district
 *     description: Add a new district to the system.
 *     tags: [State]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/StateInput'
 *     responses:
 *       201:
 *         description: State created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "State created successfully"
 *                 data:
 *                   $ref: '#/components/schemas/State'
 *       400:
 *         description: Invalid input
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Failed creating district
 */

/**
 * @swagger
 * components:
 *   schemas:
 *     StateInput:
 *       type: object
 *       required:
 *         - district
 *         - district_id
 *       properties:
 *         district:
 *           type: string
 *           example: "Tamil Nadu"
 *         district_id:
 *           type: string
 *           example: "TN01"
 *     State:
 *       allOf:
 *         - $ref: '#/components/schemas/StateInput'
 *         - type: object
 *           properties:
 *             _id:
 *               type: string
 *               example: "66c468ccf7b32793282cb10d"
 *             createdAt:
 *               type: string
 *               format: date-time
 *               example: "2025-09-22T10:00:00.000Z"
 *             updatedAt:
 *               type: string
 *               format: date-time
 *               example: "2025-09-22T10:00:00.000Z"
 */

router.route("/").get(listDistrict).post(authMiddleware, createDistrict);

export default router;
