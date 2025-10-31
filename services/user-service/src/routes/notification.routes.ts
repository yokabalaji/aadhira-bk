import { Router } from "express";
import { BulkDeleteUserNotification, BulkUpdateUserNotifications, CreateNotification, CreateUserNotification, ListUserNotifications, NotificationCount, UpdateUserNotifications } from "../controllers/notification.controller";
import { CreateUserNotificationSettings, ListUserNotificationSettings, UpdateUserNotificationSettings } from "../controllers/user.notification.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
const router = Router();

/**
 * @swagger
 * tags:
 *   name: Notifications
 *   description: API for managing user notifications
*/

/**
 * @swagger
 * /notification:
 *   get:
 *     summary: Get list of user notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of notifications retrieved successfully
*/
router.route("/").get(authMiddleware, ListUserNotifications).post(authMiddleware, CreateNotification);

/**
 * @swagger
 * /notification/count:
 *   get:
 *     summary: Get unread notification count
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved notification count
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 count:
 *                   type: integer
 *                   example: 5
*/
router.route("/count").get(authMiddleware, NotificationCount);

/**
 * @swagger
 * /notification/read-all:
 *   get:
 *     summary: Mark all user notifications as read
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications marked as read
*/
router.route("/read-all").get(authMiddleware, BulkUpdateUserNotifications);

/**
 * @swagger
 * /notification/delete-all:
 *   get:
 *     summary: Delete all user notifications
 *     tags: [Notifications]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: All notifications deleted
*/
router.route("/delete-all").get(authMiddleware, BulkDeleteUserNotification);

/**
 * @swagger
 * /notification/settings:
 *   get:
 *     summary: Get notification settings for a user 
 *     tags:
 *       - Notifications
 *     responses:
 *       200:
 *         description: A list of notifications
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Notifications fetched successfully
 *                 count:
 *                   type: integer
 *                   example: 2
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Notification'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 *
 *   post:
 *     summary: Create a new notification setting for a user
 *     tags:
 *       - Notifications
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - user_id
 *               - title
 *               - desc
 *             properties:
 *               user_id:
 *                 type: string
 *                 example: 64f2a12b9c8f5c3b1a123456
 *               title:
 *                 type: string
 *                 example: Recharge Successful
 *               setting:
 *                 type: string
 *                 example: recharge
 *               desc:
 *                 type: string
 *                 example: Your recharge of ₹100 was successful
 *               status:
 *                 type: boolean
 *                 example: true
 *     responses:
 *       201:
 *         description: Notification created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Notification created successfully
 *                 data:
 *                   $ref: '#/components/schemas/Notification'
 *       400:
 *         description: Bad request
 *       500:
 *         description: Internal server error
 *
 * components:
 *   schemas:
 *     Notification:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           example: 64f2a12b9c8f5c3b1a123456
 *         user_id:
 *           type: string
 *           example: 64f2a12b9c8f5c3b1a123456
 *         title:
 *           type: string
 *           example: Recharge Successful
 *         setting:
 *           type: string
 *           example: recharge
 *         desc:
 *           type: string
 *           example: Your recharge of ₹100 was successful
 *         status:
 *           type: boolean
 *           example: true
 *         createdAt:
 *           type: string
 *           format: date-time
 *           example: 2025-08-21T10:00:00.000Z
 */
router.route("/settings")
    .get(authMiddleware, ListUserNotificationSettings)
    .post(authMiddleware, CreateUserNotificationSettings);

/**
 * @swagger
 * /notification/settings/{id}:
 *   put:
 *     summary: Update notification settings for a user
 *     tags:
 *       - Notifications
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: Notification ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               status:
 *                 type: boolean
 *                 example: false
 *               title:
 *                 type: string
 *                 example: Recharge Failed
 *               desc:
 *                 type: string
 *                 example: Your recharge request could not be processed
 *     responses:
 *       200:
 *         description: Notification updated successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Notification updated successfully
 *                 data:
 *                   $ref: '#/components/schemas/Notification'
 *       400:
 *         description: Bad request
 *       404:
 *         description: Notification not found
 *       500:
 *         description: Internal server error
 */
router.route("/settings/:id").put(authMiddleware, UpdateUserNotificationSettings);


router.route("/user").post(authMiddleware, CreateUserNotification);

/**
 * @swagger
 * /notification/user/{id}:
 *   patch:
 *     summary: Update a user notification
 *     description: Mark a specific user notification as read or unread.
 *     tags:
 *       - Notifications
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           example: 68fb632e257c9f5cd0a0081e
 *         description: The ID of the notification to update.
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               read:
 *                 type: boolean
 *                 example: true
 *             required:
 *               - read
 *     responses:
 *       200:
 *         description: Notification updated successfully.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Notification updated successfully.
 *       404:
 *         description: Notification not found.
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 status:
 *                   type: boolean
 *                   example: false
 *                 message:
 *                   type: string
 *                   example: Notification not found.
 *       401:
 *         description: Unauthorized - Invalid or missing JWT token.
 *       500:
 *         description: Internal server error.
 */

router.route("/user/:id").patch(authMiddleware, UpdateUserNotifications);


export default router;