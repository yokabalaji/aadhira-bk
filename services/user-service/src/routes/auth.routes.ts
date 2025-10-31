import { Router } from "express";
import {
  userLogin,
  userOtpVerify,
  userRegister,
  userLoginWithPassword,
  userDelete,
  googleLogin,
  forgotOtpVerify,
  forgotPassword,
  updatePassword,
} from "../controllers/auth.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
const router = Router();

/**
 * @swagger
 * /auth/login:
 *   post:
 *     summary: User Login
 *     tags:
 *         - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               mobile:
 *                 type: string
 *     responses:
 *       200:
 *         description: User Login Successfully
 */
router.post("/login", userLogin);

/**
 * @swagger
 * /auth/verify:
 *   post:
 *     summary: Verify User OTP
 *     tags:
 *         - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               otp:
 *                 type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.post("/verify", authMiddleware, userOtpVerify);


/**
 * @swagger
 * /auth/forget-verify:
 *   post:
 *     summary: Verify OTP for Forgot Password
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, otp]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               otp:
 *                 type: string
 *                 example: "123456"
 *     responses:
 *       200:
 *         description: OTP verified successfully
 *       401:
 *         description: Invalid OTP
 *       404:
 *         description: Email not found
 */
router.post("/forget-verify", forgotOtpVerify);

/**
 * @swagger
 * /auth/password-login:
 *   post:
 *     summary: Login with Password
 *     tags:
 *         - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               mobile:
 *                 type: string
 *               password:
 *                 type: string
 *     responses:
 *       200:
 *         description: User Login Successfully
 */
router.post("/password-login", userLoginWithPassword);

/**
 * @swagger
 * /auth/register:
 *   post:
 *     summary: User Register
 *     tags:
 *       - Authentication
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               mobile:
 *                 type: string
 *               password:
 *                 type: string
 *               gender:
 *                 type: string
 *     responses:
 *       200:
 *         description: User Register Successfully
 *       409:
 *         description: User already Exist
 */
router.post("/register", userRegister);

/**
 * @swagger
 * /auth/delete:
 *   delete:
 *     summary: User Account Delete
 *     tags:
 *         - Authentication
 *     operationId: userDelete
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Account Deleted Successfully
 */
router.delete("/logout", authMiddleware, userDelete);

/**
 * @swagger
 * /auth/forget-password:
 *   post:
 *     summary: User Login
 *     tags:
 *         - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *     responses:
 *       200:
 *         description: User otp send to email Successfully
 */

router.post("/forget-password", forgotPassword);

router.post("/google-login", googleLogin);

/**
 * @swagger
 * /auth/change-password:
 *   post:
 *     summary: Forgot Password - Send OTP to Email
 *     tags:
 *       - Authentication
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, newPassword, confirmPassword]
 *             properties:
 *               email:
 *                 type: string
 *                 example: user@example.com
 *               newPassword:
 *                 type: string
 *                 example: Abcd@1234
 *               confirmPassword:
 *                 type: string
 *                 example: Abcd@1234
 *     responses:
 *       200:
 *         description: OTP sent to email successfully
 *       400:
 *         description: Bad Request (validation error)
 *       404:
 *         description: Email not found
 */
router.post('/change-password', updatePassword);

export default router;
