import express from "express";
import {
  adminWalletBalance,
  countApi,
  createAdmin,
  deleteAdmin,
  getAdmin,
  listAdmin,
  login,
  updateAdmin,
  updateAdminWallet,
} from "../controllers/admin.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";

const router = express.Router();

/**
 * @swagger
 * /admin/auth/login:
 *   post:
 *     summary: Admin Login - done
 *     tags: [Authentication]
 *     security:
 *       - bearerAuth: []
 *     operationId: createBanner
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               email:
 *                 type: string
 *               password:
 *                 type: string
 *             required:
 *               - email
 *               - password
 *     responses:
 *       200:
 *         description: Admin Login Success
 */
router.post("/auth/login", login);

/**
 * @swagger
 * /admin:
 *   get:
 *     summary: List all admins
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: name
 *         schema:
 *          type: string
 *         required: false
 *         description: Filter by user name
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
       
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of admins
 *   post:
 *     summary: Create a new admin
 *     tags: [Admin]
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
 *               wallet:
 *                 type: string
 *               role:
 *                 type: string
 *               status:
 *                 type: string
 *             required:
 *               - email
 *               - password
 *     responses:
 *       200:
 *         description: Successfully created an admin
 */
router.route("/").get(authMiddleware, listAdmin).post(authMiddleware, createAdmin);

/**
 * @swagger
 * /admin/{id}:
 *   get:
 *     summary: Get an admin by ID
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The admin ID
 *     responses:
 *       200:
 *         description: Successfully retrieved the admin
 *   put:
 *     summary: Update an admin by ID
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The admin ID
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
 *               wallet:
 *                 type: string
 *               role:
 *                 type: string
 *               status:
 *                 type: string
 *     responses:
 *       200:
 *         description: Successfully updated the admin
 *   delete:
 *     summary: Delete an admin by ID
 *     tags: [Admin]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The admin ID
 *     responses:
 *       200:
 *         description: Successfully deleted the admin
 */
router
  .route("/:id")
  .get(authMiddleware, getAdmin)
  .put(authMiddleware, updateAdmin)
  .delete(authMiddleware, deleteAdmin);

router.patch("/wallet/:id",authMiddleware, updateAdminWallet);
router.get("/wallet/:id", authMiddleware, adminWalletBalance);

router.route("/dashboard/count").get(authMiddleware, countApi);

export default router;
