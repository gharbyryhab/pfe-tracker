import express from "express";
import * as sprintController from "../controllers/sprint.js";
import { validate } from "../middlewares/validate.js";
import { loggedMiddleware, isStudent } from "../middlewares/auth.js";
import {
  createSprintSchema,
  updateSprintSchema,
  idParamSchema,
  projectIdParamSchema,
} from "../validations/sprintValidation.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Sprints
 *     description: Sprint management endpoints
 */

// ── Write routes — student only ───────────────────────────────────────────────

/**
 * @swagger
 * /api/sprints:
 *   post:
 *     summary: Create a new sprint
 *     tags: [Sprints]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - startDate
 *               - endDate
 *               - projectId
 *             properties:
 *               name:
 *                 type: string
 *                 example: "Sprint 1"
 *               description:
 *                 type: string
 *                 example: "Development of user module"
 *               startDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-10"
 *               endDate:
 *                 type: string
 *                 format: date
 *                 example: "2025-01-25"
 *               projectId:
 *                 type: string
 *                 example: "673cc3c023ef4986589d2e4a"
 *     responses:
 *       201:
 *         description: Sprint created successfully
 */
router.post(
  "/",
  loggedMiddleware,
  isStudent,
  validate({ body: createSprintSchema }),
  sprintController.createSprint
);

/**
 * @swagger
 * /api/sprints/{sprintId}:
 *   put:
 *     summary: Update a sprint
 *     tags: [Sprints]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  "/:sprintId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema, body: updateSprintSchema }),
  sprintController.updateSprint
);

/**
 * @swagger
 * /api/sprints/{sprintId}:
 *   delete:
 *     summary: Delete a sprint
 *     tags: [Sprints]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
  "/:sprintId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema }),
  sprintController.deleteSprint
);

// ── Read routes — all logged users (student + supervisors) ────────────────────

/**
 * @swagger
 * /api/sprints:
 *   get:
 *     summary: List all sprints
 *     tags: [Sprints]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/",
  loggedMiddleware,
  sprintController.findAllSprints
);

/**
 * @swagger
 * /api/sprints/project/{projectId}:
 *   get:
 *     summary: Get all sprints for a specific project
 *     tags: [Sprints]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID of the project
 *     responses:
 *       200:
 *         description: List of sprints for the project
 *       404:
 *         description: No sprints found
 */
router.get(
  "/project/:projectId",
  loggedMiddleware,
  validate({ params: projectIdParamSchema }),
  sprintController.getSprintsByProjectId
);

/**
 * @swagger
 * /api/sprints/{sprintId}:
 *   get:
 *     summary: Get sprint by id
 *     tags: [Sprints]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/:sprintId",
  loggedMiddleware,
  validate({ params: idParamSchema }),
  sprintController.findSprintById
);