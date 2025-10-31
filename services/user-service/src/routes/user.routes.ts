import express from "express";

import {
  createUser,
  deleteUser,
  getUser,
  listUser,
  removeProfilePic,
  updatePassword,
  updateUser,
  updateWallet,
  uploadUserImage,
  userCount,
  userWalletBalance,
} from "../controllers/user.controller";
import multer from "multer";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

/**
 * @swagger
 * /user:
 *   get:
 *     summary: List all Users
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: like
 *         schema:
 *          type: string
 *         required: false
 *         description: Filter the all datas
 *     responses:
 *       200:
 *         description: Data fetched Successfully
 *   post:
 *     summary: Create a new user
 *     tags: [Users]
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
 *             required:
 *               - name
 *               - email
 *               - mobile
 *               - password
 *     responses:
 *       200:
 *         description: User Created Successfully
 */
router.route("/").get(authMiddleware, listUser).post(authMiddleware, createUser);

/**
 * @swagger
 * /user/{id}:
 *   get:
 *     summary: Get user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         description: ID of the user to retrieve
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Successfully retrieved user
 */
router.route("/:id").get(authMiddleware, getUser);

/**
 * @swagger
 * /user/profile/delete-pic:
 *   delete:
 *     summary: Delete user picture
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: User Picture deleted Successfully
 */
router.route("/profile/delete-pic").delete(authMiddleware, removeProfilePic);
/**
 * @swagger
 * /user/wallet/{id}:
 *   patch:
 *     summary: Update Wallet
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               amount:
 *                 type: string
 *     responses:
 *       200:
 *         description: User Wallet updated Successfully
 */
router.patch("/wallet/:id", authMiddleware, updateWallet);
router.get("/wallet/:id", authMiddleware, userWalletBalance);

/**
 * @swagger
 * /user/profile/password_update/{id}:
 *   put:
 *     summary: Update a user's password
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - currentPassword
 *               - newPassword
 *             properties:
 *               currentPassword:
 *                 type: string
 *                 description: The user's current password
 *               newPassword:
 *                 type: string
 *                 description: The new password to set
 *     responses:
 *       200:
 *         description: User password updated successfully
 *       400:
 *         description: Bad request (missing fields or invalid data)
 *       401:
 *         description: Unauthorized (invalid or expired token)
 *       404:
 *         description: User not found
 */

router.put("/profile/password_update/:id", authMiddleware, updatePassword);

/**
 * @swagger
 * /user/profile/{id}:
 *   get:
 *     summary: Get an user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *     responses:
 *       200:
 *         description: Data fetched Successfully
 *   put:
 *     summary: Update an user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               email:
 *                 type: string
 *               mobile:
 *                 type: string
 *               dob:
 *                 type: string
 *                 format: date
 *               last_active:
 *                 type: string
 *               gender:
 *                 type: string
 *               password:
 *                 type: string
 *               step:
 *                 type: number
 *               status:
 *                 type: string
 *               profile:
 *                 type: string
 *                 format: binary
 *     responses:
 *       200:
 *         description: User updated Successfully
 *   delete:
 *     summary: Delete an user by ID
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The user ID
 *     responses:
 *       200:
 *         description: User deleted Successfully
 */
router
  .route("/profile/:id?")
  .get(authMiddleware, listUser)
  .put(authMiddleware, upload.single("profile"), updateUser)
  .delete(authMiddleware, deleteUser);

/**
 * @swagger
 * /user/create-images:
 *   post:
 *     summary: Upload property images
 *     description: Upload one or more property images. Images are processed into `.webp` format and stored in S3.
 *     tags:
 *       - Users
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *                   format: binary
 *             required:
 *               - images
 *     responses:
 *       200:
 *         description: Images uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Images uploaded successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       image_url:
 *                         type: string
 *                         example: https://your-s3-bucket.s3.amazonaws.com/Properties/1696342223-myimage.webp
 *       400:
 *         description: No files uploaded
 *       500:
 *         description: Failed to process image
 */
router.route("/create-images").post(authMiddleware, upload.single("image"), uploadUserImage);

router.route("/update-user/:id").patch(authMiddleware, updateUser);

router.route("/count/user").get(authMiddleware, userCount);

export default router;
