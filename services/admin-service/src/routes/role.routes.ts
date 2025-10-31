import express from "express";
import { listRole, createRole, getRole, updateRole, deleteRole } from "../controllers/role.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
const router = express.Router();

/**
 * @swagger
 * /role:
 *   get:
 *     summary: List roles
 *     tags: [Role]
 *     security:
 *       - bearerAuth: []
 *     operationId: listRole
 *     responses:
 *       200:
 *         description: Data Fetched Successfully
 */
router.get("/", authMiddleware, listRole);

/**
 * @swagger
 * /role:
 *   post:
 *     summary: Create a role
 *     tags: [Role]
 *     security:
 *       - bearerAuth: []
 *     operationId: createRole
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               pages:
 *                 type: array
 *                 items:
 *                   type: string
 *               privileges:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       201:
 *         description: Role Created Successfully
 */
router.post("/", createRole);

/**
 * @swagger
 * /role/{id}:
 *   get:
 *     summary: Get a role by ID
 *     tags: [Role]
 *     security:
 *       - bearerAuth: []
 *     operationId: getRole
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Success
 */
router.get("/:id", authMiddleware, getRole);

/**
 * @swagger
 * /role/{id}:
 *   put:
 *     summary: Update a role by ID
 *     tags: [Role]
 *     security:
 *       - bearerAuth: []
 *     operationId: updateRole
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               name:
 *                 type: string
 *               pages:
 *                 type: array
 *                 items:
 *                   type: string
 *               privileges:
 *                 type: array
 *                 items:
 *                   type: string
 *     responses:
 *       200:
 *         description: Role Updated Successfully
 */
router.put("/:id", authMiddleware, updateRole);

/**
 * @swagger
 * /role/{id}:
 *   delete:
 *     summary: Delete a role by ID
 *     tags: [Role]
 *     security:
 *       - bearerAuth: []
 *     operationId: deleteRole
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Role Deleted Successfully
 */
router.delete("/:id", authMiddleware, deleteRole);

export default router;
