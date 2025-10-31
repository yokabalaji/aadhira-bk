import { Router } from "express";
import { listCategories } from "../controllers/categories.controller";
const router = Router();

/**
 * @swagger
 * /category:
 *   get:
 *     summary: List all categories
 *     description: Retrieve a list of categories with optional filters. You can search by `name` or `status` using the `like` query.
 *     tags: [Categories]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: like
 *         schema:
 *           type: string
 *         required: false
 *         description: Search keyword (applies to `name` and `status` fields, case-insensitive)
 *       - in: query
 *         name: name
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter by category name
 *       - in: query
 *         name: status
 *         schema:
 *           type: string
 *           enum: [active, inactive]
 *         required: false
 *         description: Filter by category status
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *         required: false
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *         required: false
 *         description: Number of results per page
 *     responses:
 *       200:
 *         description: Successfully retrieved list of categories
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
 *                   example: 25
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Internal server error
 */
router.get("/", listCategories);

export default router;
