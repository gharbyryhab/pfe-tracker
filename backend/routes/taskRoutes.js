import express from "express";

import {
  createTask,
  getTasksByUserStory,
  getTaskById,
  updateTask,
  deleteTask,
  changeTaskStatus,
  getTaskHistory,
} from "../controllers/taskController.js";

import { loggedMiddleware, isStudent } from "../middlewares/auth.js";
import { validate } from "../middlewares/validate.js";

import {
  createTaskSchema,
  updateTaskSchema,
  changeStatusSchema,
} from "../validations/taskValidation.js";

const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: Tasks
 *   description: Task Management (Team C)
 */

/**
 * @swagger
 * /api/tasks:
 *   post:
 *     summary: Create a new task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *     responses:
 *       201:
 *         description: Task created successfully
 */
router.post(
  "/",
  loggedMiddleware,
  isStudent,
  validate(createTaskSchema),
  createTask
);

/**
 * @swagger
 * /api/tasks/userStory/{userStoryId}:
 *   get:
 *     summary: Get tasks by user story
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/userStory/:userStoryId",
  loggedMiddleware,
  getTasksByUserStory
);

/**
 * @swagger
 * /api/tasks/{taskId}:
 *   get:
 *     summary: Get task by ID
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.get("/:taskId", loggedMiddleware, getTaskById);

/**
 * @swagger
 * /api/tasks/{taskId}:
 *   put:
 *     summary: Update a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  "/:taskId",
  loggedMiddleware,
  isStudent,
  validate(updateTaskSchema),
  updateTask
);

/**
 * @swagger
 * /api/tasks/{taskId}:
 *   delete:
 *     summary: Delete a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.delete("/:taskId", loggedMiddleware, isStudent, deleteTask);

/**
 * @swagger
 * /api/tasks/{taskId}/status:
 *   patch:
 *     summary: Change the status of a task
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.patch(
  "/:taskId/status",
  loggedMiddleware,
  isStudent,
  validate(changeStatusSchema),
  changeTaskStatus
);

/**
 * @swagger
 * /api/tasks/{taskId}/history:
 *   get:
 *     summary: Get task status history
 *     tags: [Tasks]
 *     security:
 *       - bearerAuth: []
 */
router.get("/:taskId/history", loggedMiddleware, getTaskHistory);

export default router;
