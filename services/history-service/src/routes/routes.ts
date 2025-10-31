import express from "express";
import {
  createHistory,
  deleteHistory,
  getCurrentWeekDailyTotalData,
  getCurrentYearMonthlyTotalData,
  getHistory,
  getLastFiveYearsTotalData,
  getOneDayHistory,
  getTotalRevenue,
  listHistory,
  topUsers,
  updateHistory,
} from "../controllers/history.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: History
 *   description: Transaction history management
 */

/**
 * @swagger
 * /history/:
 *   get:
 *     summary: Get transaction history
 *     description: Retrieve the list of transaction history records for the logged-in user.
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of history records retrieved successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Success
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     description: History record object
 *       401:
 *         description: Unauthorized
 *
 *   post:
 *     summary: Create transaction history
 *     description: Create a new history record for a transaction.
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               user_id:
 *                 type: string
 *                 example: 650c3a93d38d1c4f7d3b1234
 *               txnid:
 *                 type: string
 *                 example: TXN123456
 *               to_user:
 *                 type: string
 *                 example: 650c3a93d38d1c4f7d3b1234
 *               from_user:
 *                 type: string
 *                 example: 650c3a93d38d1c4f7d3b5678
 *               service_name:
 *                 type: string
 *                 example: Recharge
 *               recharge_type:
 *                 type: string
 *                 example: Mobile Recharge
 *               actual_amount:
 *                 type: number
 *                 example: 250.5
 *               provider:
 *                 type: string
 *                 example: 650c3a93d38d1c4f7d3b9123
 *               category:
 *                 type: string
 *                 example: 650c3a93d38d1c4f7d3b9999
 *               order_id:
 *                 type: string
 *                 example: ORD987654
 *               reference_id:
 *                 type: string
 *                 example: 650c3a93d38d1c4f7d3b1111
 *               reference_type:
 *                 type: string
 *                 enum: [Recharge, Payment, Transfer, Other]
 *                 example: Recharge
 *     responses:
 *       201:
 *         description: History record created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Success
 *                 data:
 *                   type: object
 *                   description: Created history record
 *       400:
 *         description: Bad request (validation errors)
 *       401:
 *         description: Unauthorized
 */
router
  .route("/")
  // .get(authMiddleware, getOneDayHistory)
  .post(authMiddleware, createHistory);

/**
 * @swagger
 * /history/{id}:
 *   get:
 *     summary: Get an History by id
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The History ID
 *     responses:
 *       200:
 *         description: Successfully retrieved the History
 *   put:
 *     summary: Update an History by ID
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The History ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               username:
 *                 type: string
 *               password:
 *                 type: string
 *               role:
 *                 type: string
 *               email:
 *                 type: string
 *               mobile:
 *                 type: string
 *               status:
 *                 type: string
 *               is_super:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully updated the History
 *   delete:
 *     summary: Delete an History by ID
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The History ID
 *     responses:
 *       200:
 *         description: Successfully deleted the History
 */
router
  .route("/:id")
  .get(authMiddleware, getHistory)
  .put(authMiddleware, updateHistory)
  .delete(authMiddleware, deleteHistory);

/**
 * @swagger
 * /history/page/list:
 *   get:
 *     summary: Get paginated history records
 *     description: Retrieve a paginated list of history entries with optional filters
 *     tags: [History]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number for pagination
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of records per page
 *       - in: query
 *         name: date_range
 *         schema:
 *           type: string
 *           enum: [today, last_7_days, last_30_days, custom_range]
 *         description: Date filter for history records
 *       - in: query
 *         name: custom_from
 *         schema:
 *           type: string
 *           format: date
 *         description: Start date for custom range (YYYY-MM-DD)
 *       - in: query
 *         name: custom_to
 *         schema:
 *           type: string
 *           format: date
 *         description: End date for custom range (YYYY-MM-DD)
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: number
 *         description: Minimum pay amount filter
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: number
 *         description: Maximum pay amount filter
 *       - in: query
 *         name: recharge_type
 *         schema:
 *           type: string
 *           enum: [Mobile,Live Tv,Postpaid,Insurance,Electricity,Fastag,DTH]
 *         description: Filter history by payment type
 *       - in: query
 *         name: dispute_status
 *         schema:
 *           type: string
 *           enum: [pending, in_review, resolved, rejected, refund_initiated, refund_completed, closed]
 *         description: Filter history by dispute status
 *       - in: query
 *         name: like
 *         schema:
 *           type: string
 *         description: Search keyword (matches recharge_type, pay_amount, commission_amount)
 *     responses:
 *       200:
 *         description: Successfully retrieved history records
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Success
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                       user_id:
 *                         type: string
 *                       txnid:
 *                         type: string
 *                       service_name:
 *                         type: string
 *                       pay_amount:
 *                         type: number
 *                       dispute_status:
 *                         type: string
 *                       createdAt:
 *                         type: string
 *                         format: date-time
 *                       updatedAt:
 *                         type: string
 *                         format: date-time
 *                 count:
 *                   type: integer
 *                   example: 20
 *       401:
 *         description: Unauthorized (if not logged in)
 *       500:
 *         description: Internal server error
 */

router.route("/page/list").get(authMiddleware, listHistory);

/**
 * @swagger
 * /history/wallet/data:
 *   get:
 *     summary: Get today's wallet and transaction summary
 *     description: Retrieve the user's wallet amount, total actual amount spent today, and total savings for the day.
 *     tags:
 *       - History
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved today's wallet and transaction summary.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Success
 *                 data:
 *                   type: object
 *                   properties:
 *                     user_wallet_amount:
 *                       type: number
 *                       example: 1200.50
 *                       description: Current wallet balance of the user.
 *                     total_actual_amount:
 *                       type: number
 *                       example: 850.00
 *                       description: Total amount spent by the user today.
 *                     today_saving_amount:
 *                       type: number
 *                       example: 50.00
 *                       description: Total savings (difference between actual and pay amount) for the day.
 *       401:
 *         description: Unauthorized. Token missing or invalid.
 *       404:
 *         description: Wallet not found for the user.
 *       500:
 *         description: Internal server error.
 */
router.route("/wallet/data").get(authMiddleware, getOneDayHistory);

/**
 * @swagger
 * /history/special/top-users:
 *   get:
 *     summary: Get Top 10 Users by Total Transaction Amount
 *     description: Retrieves the top 10 users with the highest sum of actual_amount from the history collection.
 *     tags:
 *       - History
 *     security:
 *       - bearerAuth: []   # If using JWT auth
 *     responses:
 *       200:
 *         description: Successfully retrieved top 10 users
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Success
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       _id:
 *                         type: string
 *                         description: User ID
 *                       total_actual_amount:
 *                         type: number
 *                         description: Total actual_amount for the user
 *                         example: 2500
 *                       total_transactions:
 *                         type: number
 *                         description: Total number of transactions
 *                         example: 10
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.route("/special/top-users").get(authMiddleware, topUsers);

router.route("/user/weekly-data").get(authMiddleware, getCurrentWeekDailyTotalData);

router.route("/user/monthly-data").get(authMiddleware, getCurrentYearMonthlyTotalData);

router.route("/user/yearly-data").get(authMiddleware, getLastFiveYearsTotalData);

router.route("/admin/revenue").get(authMiddleware, getTotalRevenue);




export default [{ router, route: "/history" }];
