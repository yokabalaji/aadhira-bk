import express from "express";
import {
  createProperty,
  deleteProperty,
  getProperty,
  listMyProperties,
  listProperty,
  propertyCount,
  updateProperty,
  uploadPropertyImages,
} from "../controllers/property.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { createContact, deleteContact, listContact } from "../controllers/contact.controller";
import multer from "multer";

const router = express.Router();
const storage = multer.memoryStorage();
const upload = multer({ storage });

/**
 * @swagger
 * /property/contact:
 *   get:
 *     summary: List all Contact
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: property_id
 *         schema:
 *          type: string
 *         required: false
 *         description: Filter by user name
 *       - in: query
 *         name: like
 *         schema:
 *          type: string
 *         required: false
 *         description: Search Filter
       
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of Properties
 *   post:
 *     summary: Create a new Contact
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         contact/json:
 *           schema:
 *             type: object
 *             properties:
 *               property_id:
 *                 type: string
 *             required:
 *               - property_id
 *     responses:
 *       200:
 *         description: Successfully created an Contact
 */
router.route("/contact").get(authMiddleware, listContact).post(authMiddleware, createContact);

/**
 * @swagger
 * /property/contact/{id}:
 *   delete:
 *     summary: Delete an Contact by ID
 *     tags: [Contact]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The Property ID
 *     responses:
 *       200:
 *         description: Successfully deleted the Property
 */

router.delete("/contact/:id", authMiddleware, deleteContact);

/**
 * @swagger
 * /property:
 *   get:
 *     summary: List all Properties
 *     tags: [Property]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: title
 *         schema:
 *           type: string
 *         required: false
 *         description: Filter by property title
 *       - in: query
 *         name: category
 *         schema:
 *           type: string
 *           enum: [Residential, Commercial]
 *         required: false
 *         description: Filter by property category
 *       - in: query
 *         name: propertyType
 *         schema:
 *           type: string
 *           enum: [Apartment, House, Villa, Office, Shop, Warehouse]
 *         required: false
 *         description: Filter by property type
 *     responses:
 *       200:
 *         description: Successfully retrieved the list of Properties
 *
 *   post:
 *     summary: Create a new Property
 *     tags: [Property]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               description:
 *                 type: string
 *               price:
 *                 type: number
 *               address:
 *                 type: string
 *               location:
 *                 type: string
 *               owner:
 *                 type: number
 *               images:
 *                 type: array
 *                 items:
 *                   type: string
 *               available:
 *                 type: boolean
 *               lookingTo:
 *                 type: string
 *                 enum: [Rent, Lease]
 *               postBy:
 *                 type: string
 *                 enum: [Owner, Agent]
 *               category:
 *                 type: string
 *                 enum: [Residential, Commercial]
 *               propertyType:
 *                 type: string
 *                 enum: [Apartment, House, Villa, Office, Shop, Warehouse]
 *             required:
 *               - title
 *               - description
 *               - price
 *               - address
 *               - owner
 *               - lookingTo
 *               - postBy
 *               - category
 *               - propertyType
 *     responses:
 *       200:
 *         description: Successfully created a Property
 */
router
  .route("/")
  .get(authMiddleware, listProperty)
  .post(authMiddleware, upload.array("images", 10), createProperty);
router.route("/my-properties").get(authMiddleware, listMyProperties);
router.route("/create-images").post(authMiddleware, upload.array("images", 10), uploadPropertyImages);

/**
 * @swagger
 * /property/{id}:
 *   get:
 *     summary: Get an Property by ID
 *     tags: [Property]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The Property ID
 *     responses:
 *       200:
 *         description: Successfully retrieved the Property
 *   put:
 *     summary: Update an Property by ID
 *     tags: [Property]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The Property ID
 *     requestBody:
 *       required: true
 *       content:
 *         contact/json:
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
 *         description: Successfully updated the Property
 *   delete:
 *     summary: Delete an Property by ID
 *     tags: [Property]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The Property ID
 *     responses:
 *       200:
 *         description: Successfully deleted the Property
 */
router
  .route("/:id")
  .get(authMiddleware, getProperty)
  .put(authMiddleware, updateProperty)
  .delete(authMiddleware, deleteProperty);


  router.route("/property-count/count").get(authMiddleware,propertyCount)

// export default [{ router, route: "/property" }];
export default router;
