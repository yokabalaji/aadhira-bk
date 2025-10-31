import express from "express";
import {
  createBenificiaryUser,
  createFundRequest,
  createOnboardingUser,
  deleteFundRequest,
  getBenificiaryDetails,
  getBenificiaryUserDb,
  getFundRequest,
  listFundRequest,
  moneyTransactionList,
  sendOtpOnboardingUser,
  topTenDistibutor,
  transferMoney,
  updateFundRequest,
  verifyFundRequest,
  verifyOnboardingUser,
} from "../controllers/fund-request.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";

const router = express.Router();

/**
 * @swagger
 * /fund-request:
 *   get:
 *     summary: List all FundRequests
 *     tags: [FundRequest]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: role
 *         schema:
 *          type: string
 *         required: false
 *         description: Filter by user role
 *       - in: query
 *         name: like
 *         schema:
 *          type: string
 *         required: false
 *         description: Search Filter
 *       - in: query
 *         name: sender_type
 *         schema:
 *          type: string
 *         required: false
 *         description: Search Filter
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of FundRequests
 *   post:
 *     summary: Create a new FundRequest
 *     tags: [FundRequest]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               receiver_id:
 *                 type: string
 *               sender_id:
 *                 type: string
 *               sender_type:
 *                 type: string
 *               amount:
 *                 type: number
 *               commission:
 *                 type: number
 *               reference_id:
 *                 type: string
 *               payment_date:
 *                 type: string
 *                 format: date
 *               payment_mode:
 *                 type: string
 *               remarks:
 *                 type: string
 *               status:
 *                 type: string
 *             required:
 *               - email
 *               - password
 *     responses:
 *       200:
 *         description: Successfully created an FundRequest
 */
router.route("/").get(authMiddleware, listFundRequest).post(authMiddleware, createFundRequest);

/**
 * @swagger
 * /fund-request/{id}:
 *   get:
 *     summary: Get an FundRequest by ID
 *     tags: [FundRequest]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The FundRequest ID
 *     responses:
 *       200:
 *         description: Successfully retrieved the FundRequest
 *   put:
 *     summary: Update an FundRequest by ID
 *     tags: [FundRequest]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The FundRequest ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully updated the FundRequest
 *   delete:
 *     summary: Delete an FundRequest by ID
 *     tags: [FundRequest]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The FundRequest ID
 *     responses:
 *       200:
 *         description: Successfully deleted the FundRequest
 */
router
  .route("/:id")
  .get(authMiddleware, getFundRequest)
  .put(authMiddleware, updateFundRequest)
  .delete(authMiddleware, deleteFundRequest);

router.get("/verify/:id", authMiddleware, verifyFundRequest);

/**
 * @swagger
 * /fund-request/onboardinguser:
 *   post:
 *     summary: Create onboarding (sender) user
 *     description: Accepts sender details and calls the external DMT sender registration API. Route is protected by authMiddleware.
 *     tags:
 *       - MoneyTransfer
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - senderMobileNo
 *               - senderName
 *               - senderGender
 *             properties:
 *               senderMobileNo:
 *                 type: string
 *                 example: "8695689890"
 *               senderName:
 *                 type: string
 *                 example: "AATHIRAA COMMUNICATION"
 *               senderGender:
 *                 type: string
 *                 enum: [male, female, other]
 *                 example: "male"
 *     responses:
 *       200:
 *         description: Successful response from the DMT API
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: string
 *                   example: "success"
 *                 message:
 *                   type: string
 *                   example: "Sender registered successfully"
 *                 data:
 *                   type: object
 *                   additionalProperties: true
 *       400:
 *         description: Bad request
 *       401:
 *         description: Unauthorized
 *       500:
 *         description: Internal server error
 */
router.route("/onboardinguser").post(authMiddleware, createOnboardingUser);

/**
 * @swagger
 * /fund-request/onboardinguser/send-otp:
 *   post:
 *     summary: Verify onboarding user (Send OTP for Money Transfer)
 *     description: This endpoint sends an OTP for sender verification using the Money Transfer API.
 *     tags:
 *       - MoneyTransfer
 *     security:
 *       - bearerAuth: []     # Requires Authorization header (JWT)
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - senderId
 *               - senderMobileNo
 *             properties:
 *               senderId:
 *                 type: string
 *                 example: "123456"
 *                 description: Unique ID of the sender.
 *               senderMobileNo:
 *                 type: string
 *                 example: "9876543210"
 *                 description: Mobile number of the sender.
 *     responses:
 *       200:
 *         description: OTP request successfully sent.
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
 *                   example: "Create Onboarding user"
 *                 data:
 *                   type: object
 *                   description: Response from Money Transfer API.
 *       400:
 *         description: Invalid request or API error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: number
 *                   example: 400
 *                 message:
 *                   type: string
 *                   example: "Invalid sender ID"
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Internal Server Error
 */

router.route("/onboardinguser/send-otp").post(authMiddleware, sendOtpOnboardingUser);

/**
 * @swagger
 *  /fund-request/onboardinguser/verify:
 *   post:
 *     summary: Verify onboarding user (Verify OTP for Money Transfer)
 *     description: This endpoint verifies the OTP sent to the sender for onboarding using the Money Transfer API.
 *     tags:
 *       - MoneyTransfer
 *     security:
 *       - bearerAuth: []   # JWT Authorization
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - senderId
 *               - senderMobileNo
 *               - otp
 *             properties:
 *               senderId:
 *                 type: string
 *                 example: "1524"
 *                 description: Unique ID of the sender.
 *               senderMobileNo:
 *                 type: string
 *                 example: "8695689890"
 *                 description: Sender's mobile number.
 *               otp:
 *                 type: string
 *                 example: "123456"
 *                 description: OTP sent to the sender.
 *     responses:
 *       200:
 *         description: OTP verified successfully.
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
 *                   example: "Create Onboarding user"
 *                 data:
 *                   type: object
 *                   description: Response from Money Transfer API.
 *       400:
 *         description: Invalid OTP or API error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: number
 *                   example: 400
 *                 message:
 *                   type: string
 *                   example: "Invalid OTP"
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Internal server error
 */
router.route("/onboardinguser/verify").post(authMiddleware, verifyOnboardingUser);

/**
 * @swagger
 *  /fund-request/add-benificiary-user:
 *   post:
 *     summary: Create a beneficiary user (Add beneficiary for Money Transfer)
 *     description: This endpoint adds a new beneficiary for a sender using the Money Transfer API.
 *     tags:
 *       - MoneyTransfer
 *     security:
 *       - bearerAuth: []   # JWT Authorization
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - senderId
 *               - senderMobileNo
 *               - beneficiaryName
 *               - beneficiaryAccNo
 *               - bankIfscCod
 *               - beneficiaryBankName
 *               - beneficiaryMobileNumber
 *               - trnasferMode
 *             properties:
 *               senderId:
 *                 type: string
 *                 example: "1524"
 *                 description: Unique ID of the sender.
 *               senderMobileNo:
 *                 type: string
 *                 example: "8695686789"
 *                 description: Sender's mobile number.
 *               beneficiaryName:
 *                 type: string
 *                 example: "John Doe"
 *                 description: Name of the beneficiary.
 *               beneficiaryAccNo:
 *                 type: string
 *                 example: "42792167890"
 *                 description: Beneficiary's account number.
 *               bankIfscCod:
 *                 type: string
 *                 example: "SBIN0078543"
 *                 description: IFSC code of the beneficiary bank.
 *               beneficiaryBankName:
 *                 type: string
 *                 example: "State Bank of India"
 *                 description: Name of the beneficiary bank.
 *               beneficiaryMobileNumber:
 *                 type: string
 *                 example: "8695689293"
 *                 description: Mobile number of the beneficiary.
 *               trnasferMode:
 *                 type: string
 *                 example: "NEFT"
 *                 description: Transfer mode (NEFT/IMPS/RTGS).
 *     responses:
 *       200:
 *         description: Beneficiary added successfully.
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
 *                   example: "Create Onboarding user"
 *                 data:
 *                   type: object
 *                   description: Response from Money Transfer API.
 *       400:
 *         description: Invalid request or API error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: number
 *                   example: 400
 *                 message:
 *                   type: string
 *                   example: "Invalid beneficiary account"
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Internal server error
 */
router.route("/add-benificiary-user").post(authMiddleware, createBenificiaryUser);

// /**
//  * @swagger
//  * /fund-request/get-benificiary-user:
//  *   post:
//  *     summary: Get beneficiary user details
//  *     description: Fetches beneficiary details for a sender. If `beneficiaryId` is provided, fetches a specific beneficiary; otherwise, fetches all beneficiaries for the sender.
//  *     tags:
//  *       - MoneyTransfer
//  *     security:
//  *       - bearerAuth: []   # JWT Authorization
//  *     requestBody:
//  *       required: true
//  *       content:
//  *         application/json:
//  *           schema:
//  *             type: object
//  *             required:
//  *               - senderId
//  *               - senderMobileNo
//  *             properties:
//  *               senderId:
//  *                 type: string
//  *                 example: "1524"
//  *                 description: Unique ID of the sender.
//  *               senderMobileNo:
//  *                 type: string
//  *                 example: "8695689293"
//  *                 description: Sender's mobile number.
//  *               beneficiaryId:
//  *                 type: string
//  *                 example: "123456"
//  *                 description: Optional. If provided, fetches a specific beneficiary.
//  *     responses:
//  *       200:
//  *         description: Beneficiary details fetched successfully.
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 success:
//  *                   type: boolean
//  *                   example: true
//  *                 message:
//  *                   type: string
//  *                   example: "Get beneficiary user"
//  *                 data:
//  *                   type: object
//  *                   description: Response from Money Transfer API.
//  *       400:
//  *         description: Invalid request or API error.
//  *         content:
//  *           application/json:
//  *             schema:
//  *               type: object
//  *               properties:
//  *                 statusCode:
//  *                   type: number
//  *                   example: 400
//  *                 message:
//  *                   type: string
//  *                   example: "Invalid beneficiary ID"
//  *       401:
//  *         description: Unauthorized (missing or invalid token)
//  *       500:
//  *         description: Internal server error
//  */
router.route("/get/benificiary-user").get(authMiddleware, getBenificiaryUserDb);

/**
 * @swagger
 * /fund-request/get-benificiary-user-deatails:
 *   post:
 *     summary: Get detailed beneficiary user information
 *     description: Fetches detailed information for a specific beneficiary of a sender using the Money Transfer API.
 *     tags:
 *       - MoneyTransfer
 *     security:
 *       - bearerAuth: []   # JWT Authorization
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - senderId
 *               - beneficiaryId
 *             properties:
 *               senderId:
 *                 type: string
 *                 example: "1524"
 *                 description: Unique ID of the sender.
 *               beneficiaryId:
 *                 type: string
 *                 example: "123456"
 *                 description: Unique ID of the beneficiary.
 *     responses:
 *       200:
 *         description: Detailed beneficiary information fetched successfully.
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
 *                   example: "Get beneficiary user"
 *                 data:
 *                   type: object
 *                   description: Response from Money Transfer API.
 *       400:
 *         description: Invalid request or API error.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 statusCode:
 *                   type: number
 *                   example: 400
 *                 message:
 *                   type: string
 *                   example: "Invalid beneficiary ID"
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       500:
 *         description: Internal server error
 */
router.route("/get-benificiary-user-deatails").post(authMiddleware, getBenificiaryDetails);

/**
 * @swagger
 * /fund-request/money-transfer:
 *   post:
 *     summary: Initiate money transfer
 *     description: Transfers money from a sender to a beneficiary using the Money Transfer API.
 *     tags:
 *       - MoneyTransfer
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - senderId
 *               - senderMobileNo
 *               - beneficiaryId
 *               - transferType
 *               - amount
 *             properties:
 *               senderId:
 *                 type: string
 *                 example: "1524"
 *               senderMobileNo:
 *                 type: string
 *                 example: "8695688675"
 *               beneficiaryId:
 *                 type: string
 *                 example: "123456"
 *               transferType:
 *                 type: string
 *                 enum: [IMPS, NEFT, RTGS]
 *                 example: "NEFT"
 *                 description: Mode of transfer
 *               amount:
 *                 type: number
 *                 example: 1000
 *     responses:
 *       200:
 *         description: Money transfer successful.
 *       400:
 *         description: Invalid request or API error.
 */
router.route("/money-transfer").post(authMiddleware, transferMoney);

/**
 * @swagger
 * /fund-request/top-distibutor/top:
 *   get:
 *     summary: Get Top 10 Distributors
 *     description: Retrieve the top 10 distributors based on total transaction amount and total number of transactions.
 *     tags:
 *       - TopDistributor
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved top 10 distributors.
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
 */
router.route("/top-distibutor/top").get(authMiddleware, topTenDistibutor);

/**
 * @swagger
 * /fund-request/money-transfer/page:
 *   get:
 *     summary: Get Money Transaction List
 *     description: Retrieve paginated list of money transfer transactions filtered by date (YYYY-MM-DD), search, and sort options.
 *     tags:
 *       - MoneyTransfer
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           example: 1
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           example: 10
 *       - in: query
 *         name: like
 *         schema:
 *           type: string
 *           example: SBI
 *         description: Search keyword for filtering data.
 *       - in: query
 *         name: sort
 *         schema:
 *           type: string
 *           enum: [transactionamount, -transactionamount]
 *           example: desc
 *       - in: query
 *         name: from_date
 *         schema:
 *           type: string
 *           format: date
 *           example: "2025-10-10"
 *         description: Start date in YYYY-MM-DD format.
 *       - in: query
 *         name: to_date
 *         schema:
 *           type: string
 *           format: date
 *           example: "2025-10-13"
 *         description: End date in YYYY-MM-DD format.
 *     responses:
 *       200:
 *         description: Successfully retrieved the transaction list.
 *         content:
 *           application/json:
 *             example:
 *               message: Success
 *               count: 2
 *               data:
 *                 - _id: "670ab5c1d9f1a8a88d2cabc1"
 *                   accountno: "1234567890"
 *                   bankname: "State Bank of India"
 *                   beneficiaryname: "Balaji"
 *                   transfertype: "NEFT"
 *                   transactionDate: "Mon Oct 13 2025 17:41:28 GMT+0530 (India Standard Time)"
 *                   transactionamount: 1000
 *                   status: "Success"
 */

router.route("/money-transfer/page").get(authMiddleware, moneyTransactionList);

export default [{ router, route: "/fund-request" }];
