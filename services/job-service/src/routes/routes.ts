import express from "express";
import { createJob, deleteJob, getJob, getJobsByUserId, listJob, updateJob } from "../controllers/job.controller";
import { authMiddleware } from "@aathiraa/common/dist/middlewares/auth.middleware";
import { createApplication, deleteApplication, listApplication } from "../controllers/application.controller";

const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Job:
 *       type: object
 *       required:
 *         - title
 *         - description
 *         - company
 *         - number_of_openings
 *         - address
 *         - monthly_income
 *         - job_poster_name
 *         - job_poster_number
 *         - anual_income
 *         - job_type
 *         - posted_by
 *         - skills
 *         - experience
 *         - state
 *         - schedule
 *         - district
 *         - qualification
 *       properties:
 *         id:
 *           type: string
 *           description: Auto-generated ID of the job
 *         title:
 *           type: string
 *         description:
 *           type: string
 *         company:
 *           type: string
 *         job_poster_name:
 *           type: string
 *         job_poster_number:
 *           type: string
 *         number_of_openings:
 *           type: number
 *         address:
 *           type: string
 *         monthly_income:
 *           type: number
 *         anual_income:
 *           type: number
 *         job_type:
 *           type: string
 *           enum: [Full-Time, Part-Time, Freelancer, Internship, Permanent]
 *         posted_by:
 *           type: string
 *         skills:
 *           type: array
 *           items:
 *             type: string
 *         experience:
 *           type: string
 *           enum: ['0-1', '1-3', '2-3', '3-5', '5+']
 *         state:
 *           type: string
 *         schedule:
 *           type: string
 *           enum: [Day shift, Night shift, Morning shift, Rotational shift]
 *         district:
 *           type: string
 *         qualification:
 *           type: string
 *           enum: ["Below 10th", "10th", "12th", "Diploma/ITI", "UG", "PG"]
 *         isActive:
 *           type: boolean
 *       example:
 *         title: Software Engineer
 *         description: Build and maintain backend services
 *         company: Avanexa Tech
 *         job_poster_name: Balaji
 *         job_poster_number: "+91-9876543210"
 *         number_of_openings: 2
 *         address: Chennai, India
 *         monthly_income: 40000
 *         anual_income: 480000
 *         job_type: Full-Time
 *         posted_by: Admin
 *         skills: ["Node.js", "MongoDB", "Express"]
 *         experience: "0-1"
 *         state: Tamil Nadu
 *         schedule: Day shift
 *         district: Chennai
 *         qualification: ["Below 10th", "10th", "12th", "Diploma/ITI", "UG", "PG"]
 *         isActive: true
 */

/**
 * @swagger
 * /job/application:
 *   get:
 *     summary: List all Application
 *     tags: [Application]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: job_id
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
 *         description: Successfully retrieved the list of Jobs
 *   post:
 *     summary: Create a new Application
 *     tags: [Application]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               job_id:
 *                 type: string
 *             required:
 *               - job_id
 *     responses:
 *       200:
 *         description: Successfully created an Application
 */
router.route("/application").get(authMiddleware, listApplication).post(authMiddleware, createApplication);

/**
 * @swagger
 * /job/application/{id}:
 *   delete:
 *     summary: Delete an Application by ID
 *     tags: [Application]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The Job ID
 *     responses:
 *       200:
 *         description: Successfully deleted the Job
 */

router.delete("/application/:id", authMiddleware, deleteApplication);

/**
 * @swagger
 * /jobs:
 *   post:
 *     summary: Create a new job posting
 *     tags: [Jobs]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/Job'
 *     responses:
 *       201:
 *         description: Job created successfully
 *       400:
 *         description: Invalid input
 */
router.route("/jobs").post(authMiddleware, createJob);

/**
 * @swagger
 * /job/{id}:
 *   get:
 *     summary: Get an Job by ID
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The Job ID
 *     responses:
 *       200:
 *         description: Successfully retrieved the Job
 *   put:
 *     summary: Update an Job by ID
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         schema:
 *           type: string
 *         required: true
 *         description: The Job ID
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
 *         description: Successfully updated the Job
 */
router.get("/job/:id", authMiddleware, getJob);

/**
 * @swagger
 * /job/{id}:
 *   delete:
 *     summary: Delete a Job by ID
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *         description: The Job ID
 *     responses:
 *       200:
 *         description: Successfully deleted the Job
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Success
 *       404:
 *         description: Job not found
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: Job not found
 */

router.delete("/job/:id", authMiddleware, deleteJob);

/**
 * @swagger
 * /jobs:
 *   get:
 *     summary: Get all jobs with filters and pagination
 *     description: Fetch a paginated list of job postings with optional filters such as state, district, job type, qualification, annual income range, and search keyword.
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Page number (for pagination)
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Number of items per page
 *       - in: query
 *         name: state
 *         schema:
 *           type: string
 *         description: Filter jobs by state
 *       - in: query
 *         name: district
 *         schema:
 *           type: string
 *         description: Filter jobs by district
 *       - in: query
 *         name: job_type
 *         schema:
 *           type: string
 *         description: Filter jobs by job type
 *       - in: query
 *         name: qualification
 *         schema:
 *           type: string
 *         description: Filter jobs by qualification
 *       - in: query
 *         name: like
 *         schema:
 *           type: string
 *         description: Search keyword (matches company, experience, state, or district)
 *       - in: query
 *         name: minIncome
 *         schema:
 *           type: number
 *         description: Minimum annual income filter
 *       - in: query
 *         name: experience
 *         schema:
 *           type: string
 *           enum: [0-1, 1-3, 3-5, 2-3 , 5+, All]
 *         description: Experience filter
 *       - in: query
 *         name: maxIncome
 *         schema:
 *           type: number
 *         description: Maximum annual income filter
 *     responses:
 *       200:
 *         description: List of jobs fetched successfully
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
 *                     $ref: '#/components/schemas/Job'
 *       400:
 *         description: Bad request (e.g., maxPrice < minPrice)
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 message:
 *                   type: string
 *                   example: The maxPrice must be greater than or equal to the minPrice.
 *       401:
 *         description: Unauthorized (if user not logged in)
 *       500:
 *         description: Internal server error
 */

router.get("/jobs", authMiddleware, listJob);

/**
 * @swagger
 * /user/job:
 *   get:
 *     summary: Get jobs posted by the current user
 *     description: Retrieve all jobs created by the authenticated user
 *     tags: [Jobs]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Successfully retrieved jobs by the user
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
 *                   example: Jobs fetched successfully
 *                 data:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Job'
 *       401:
 *         description: Unauthorized (if user not logged in)
 *       404:
 *         description: No jobs found for the user
 *       500:
 *         description: Internal server error
 */
router.get("/user/job", authMiddleware, getJobsByUserId);

export default [{ router, route: "/" }];
