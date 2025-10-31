import { Router } from "express";
import {
  CreateRechargeOperator,
  DeleteRechargeOperator,
  ListRechargeOperators,
  UpdateRechargeOneOperator,
  UpdateRechargeOperator,
  getPlanOperator,
} from "../controllers/operators.controller";

const router = Router();

/**
 * @swagger
 * /operator:
 *   get:
 *     summary: List operators
 *     description: Retrieve a list of operators with optional filters. The response includes category and provider details.
 *     tags: [Operators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: like
 *         schema:
 *           type: string
 *         required: false
 *         description: Case-insensitive search (applies to operator `name` field).
 *       - in: query
 *         name: skipKey
 *         schema:
 *           type: string
 *         required: false
 *         description: Field name to skip (used with `skipVal`).
 *       - in: query
 *         name: skipVal
 *         schema:
 *           type: string
 *         required: false
 *         description: Value of `skipKey` to exclude from results.
 *       - in: query
 *         name: id
 *         schema:
 *           type: string
 *           example: 64d09fa6c5e2ab23a6c1b9a3
 *         required: false
 *         description: Filter by operator ID.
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
 *         description: Successfully retrieved list of operators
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
 *                   example: 42
 *       400:
 *         description: Invalid request parameters
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Internal server error
 */
router.get("/", ListRechargeOperators);
router.get("/getPlanOperator", getPlanOperator);

/**
 * @swagger
 * /operator:
 *   post:
 *     summary: Create operator(s)
 *     description: Create a new operator or multiple operators in bulk.
 *     tags: [Operators]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             oneOf:
 *               - type: object
 *                 required:
 *                   - operator
 *                   - op_code
 *                   - provider
 *                   - commission
 *                   - commission_type
 *                   - category_id
 *                 properties:
 *                   operator:
 *                     type: string
 *                     example: Airtel Fastag
 *                   op_code:
 *                     type: string
 *                     example: AIRTELTAG
 *                   provider:
 *                     type: string
 *                     description: Provider ID (ObjectId)
 *                     example: 64d09fa6c5e2ab23a6c1b9a3
 *                   commission:
 *                     type: number
 *                     example: 2.5
 *                   commission_type:
 *                     type: string
 *                     enum: [flat, percentage]
 *                     example: percentage
 *                   category_id:
 *                     type: string
 *                     description: Category ID (ObjectId)
 *                     example: 64d09fa6c5e2ab23a6c1b9a4
 *               - type: array
 *                 items:
 *                   type: object
 *                   required:
 *                     - operator
 *                     - op_code
 *                     - provider
 *                     - commission
 *                     - commission_type
 *                     - category_id
 *                   properties:
 *                     operator:
 *                       type: string
 *                       example: Paytm Fastag
 *                     op_code:
 *                       type: string
 *                       example: PAYTMTAG
 *                     provider:
 *                       type: string
 *                       example: 64d09fa6c5e2ab23a6c1b9a5
 *                     commission:
 *                       type: number
 *                       example: 1.8
 *                     commission_type:
 *                       type: string
 *                       enum: [flat, percentage]
 *                       example: flat
 *                     category_id:
 *                       type: string
 *                       example: 64d09fa6c5e2ab23a6c1b9a6
 *     responses:
 *       201:
 *         description: Operator(s) created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Operator created successfully
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       403:
 *         description: Operator already exists
 *       500:
 *         description: Internal server error
 */
router.post("/", CreateRechargeOperator);

/**
 * @swagger
 * /operator/{id}:
 *   put:
 *     summary: Update an operator
 *     description: Update operator details by operator ID.
 *     tags: [Operators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           example: 64d09fa6c5e2ab23a6c1b9a3
 *         description: The operator ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               operator:
 *                 type: string
 *                 example: Airtel Fastag
 *               op_code:
 *                 type: string
 *                 example: AIRTELTAG
 *               provider:
 *                 type: string
 *                 example: 64d09fa6c5e2ab23a6c1b9a4
 *               commission:
 *                 type: number
 *                 example: 2.5
 *               commission_type:
 *                 type: string
 *                 enum: [flat, percentage]
 *                 example: percentage
 *               category_id:
 *                 type: string
 *                 example: 64d09fa6c5e2ab23a6c1b9a5
 *     responses:
 *       200:
 *         description: Operator updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Operator updated successfully
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       404:
 *         description: Operator not found
 *       500:
 *         description: Internal server error
 */
router.put("/:id", UpdateRechargeOperator);

/**
 * @swagger
 * /operator/{id}:
 *   delete:
 *     summary: Delete an operator
 *     tags: [Operators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The operator ID to delete
 *     responses:
 *       200:
 *         description: Operator deleted successfully
 *       404:
 *         description: Operator not found
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.delete("/:id", DeleteRechargeOperator);

/**
 * @swagger
 * /operator/updateone/{id}:
 *   put:
 *     summary: Update an operator
 *     description: Update operator details by operator ID.
 *     tags: [Operators]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           example: 64d09fa6c5e2ab23a6c1b9a3
 *         description: The operator ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               operator:
 *                 type: string
 *                 example: Airtel Fastag
 *               op_code:
 *                 type: string
 *                 example: AIRTELTAG
 *               provider:
 *                 type: string
 *                 example: 64d09fa6c5e2ab23a6c1b9a4
 *               commission:
 *                 type: number
 *                 example: 2.5
 *               commission_type:
 *                 type: string
 *                 enum: [flat, percentage]
 *                 example: percentage
 *               category_id:
 *                 type: string
 *                 example: 64d09fa6c5e2ab23a6c1b9a5
 *     responses:
 *       200:
 *         description: Operator updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Operator updated successfully
 *       400:
 *         description: Invalid request body
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       404:
 *         description: Operator not found
 *       500:
 *         description: Internal server error
 */
router.put("/updateone/:id", UpdateRechargeOneOperator);

export default router;
