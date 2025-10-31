import { Router } from "express";
import {
  getRechargeHistory,
  planList,
  TransactionHistory,
  TriggerRecharge,
} from "../controllers/recharge.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
const router = Router();

/**
 * @swagger
 * /recharge/fetch-plans:
 *   get:
 *     summary: Fetch recharge/bill/plan details
 *     description: Retrieve plans, offers, or customer/bill info from different providers (`mplan`, `ekychub`) depending on the `type` query. Each provider requires specific parameters.
 *     tags: [Recharge]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: provider
 *         required: true
 *         schema:
 *           type: string
 *           example: 64d09fa6c5e2ab23a6c1b9a3
 *         description: Provider ID (ObjectId).
 *       - in: query
 *         name: type
 *         required: true
 *         schema:
 *           type: string
 *           enum:
 *             - CUSTOMER_PREPAID
 *             - PREPAID
 *             - DTH_CUSTOMER
 *             - DTH
 *             - DTH_ROFFER
 *             - ELECTRICITY
 *             - OPERATOR
 *             - DTH_OPERATOR
 *             - POSTPAID
 *             - OPERATOR_FETCH
 *             - PLAN_FETCH
 *             - DTH_FETCH
 *             - BILL_FETCH
 *             - FASTAG
 *         example: PREPAID
 *         description: The type of plan/info to fetch. Supported values depend on provider (`mplan`, `ekychub`).
 *       - in: query
 *         name: operator
 *         schema:
 *           type: string
 *         required: false
 *         description: Operator code (used for plan lookup).
 *       - in: query
 *         name: tel
 *         schema:
 *           type: string
 *         required: false
 *         description: Customer mobile number (used in multiple types).
 *       - in: query
 *         name: circle
 *         schema:
 *           type: string
 *         required: false
 *         description: Circle/region code for prepaid plan lookup.
 *       - in: query
 *         name: circleCode
 *         schema:
 *           type: string
 *         required: false
 *         description: Circle code (used with `ekychub` PLAN_FETCH).
 *       - in: query
 *         name: customer_id
 *         schema:
 *           type: string
 *         required: false
 *         description: Customer ID (used in DTH, DTH_CUSTOMER, DTH_FETCH, BILL_FETCH).
 *       - in: query
 *         name: stdcode
 *         schema:
 *           type: string
 *         required: false
 *         description: STD code (used for POSTPAID plan lookup).
 *       - in: query
 *         name: vehicle_number
 *         schema:
 *           type: string
 *         required: false
 *         description: Vehicle number (used for FASTAG lookup).
 *     responses:
 *       200:
 *         description: Successfully fetched plan data
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Successfully fetched plan data
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *       400:
 *         description: Invalid request or missing parameters
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       404:
 *         description: Provider not found
 *       500:
 *         description: Internal server error
 */
router.get("/fetch-plans", authMiddleware, planList);

/**
 * @swagger
 * /recharge:
 *   post:
 *     summary: Perform a mobile/DTH recharge
 *     description: Deducts wallet balance, calls the respective provider API (Inspay, MyRC, MRobotics, VMaxec), and logs the recharge transaction.
 *     tags: [Recharge]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - op_code
 *               - recharge_number
 *               - amount
 *             properties:
 *               user_id:
 *                 type: string
 *                 example: "64fa847b1d725bca0e6c9d1f"
 *               op_code:
 *                 type: string
 *                 example: "VODAFONE"
 *                 description: Operator code for the recharge
 *               recharge_number:
 *                 type: string
 *                 example: "9876543210"
 *                 description: Mobile/DTH number to be recharged
 *               amount:
 *                 type: number
 *                 example: 199
 *                 description: Recharge amount to be deducted from wallet
 *     responses:
 *       200:
 *         description: Recharge successful
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: "Recharge successful"
 *       400:
 *         description: Invalid input or insufficient balance
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 error:
 *                   type: string
 *                   example: "Low wallet balance. avail: Rs50"
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error or provider failure
 */
router.post("/", TriggerRecharge);

/**
 * @swagger
 * /recharge/transaction:
 *   get:
 *     summary: Get all or current user's recharge transactions
 *     tags: [Recharge]
 *     description: Retrieve all recharge transactions or only those for the current authenticated user.
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved transactions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       user_id:
 *                         type: string
 *                       amount:
 *                         type: number
 *                       status:
 *                         type: string
 */
router.get("/transaction", TransactionHistory);

/**
 * @swagger
 * /recharge/transaction/{user_id}:
 *   get:
 *     summary: Get recharge transactions by user ID
 *     tags: [Recharge]
 *     description: Retrieve recharge transactions for the specified user ID.
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: user_id
 *         required: true
 *         description: The ID of the user whose transactions are to be retrieved
 *         schema:
 *           type: string
 *           example: 6762b95103e1a4d0c20dae5f
 *     responses:
 *       200:
 *         description: Successfully retrieved transactions
 *       404:
 *         description: No transactions found for the user
 */
router.get("/transaction/:user_id", TransactionHistory);

/**
 * @swagger
 * /recharge/my-commission:
 *   get:
 *     summary: Get recharge history
 *     description: Fetches recharge history of the logged-in user.
 *     tags:
 *       - Recharge
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Recharge history fetched successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Recharge list fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     additionalProperties: true
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Server error
 */

router.get("/my-commission", authMiddleware, getRechargeHistory);

export default router;
