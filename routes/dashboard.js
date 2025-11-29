// routes/dashboard.js
import express from "express";
import * as dashboardController from "../controllers/dashboard.js";
import { validate } from "../middlewares/validate.js";
import { loggedMiddleware } from "../middlewares/auth.js";
import { dashboardIdParamSchema } from "../validations/dashboardValidation.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Dashboard
 *     description: Project dashboard endpoints
 */

/**
 * @swagger
 * /api/dashboard/timeline/{projectId}:
 *   get:
 *     summary: Get project timeline (journal du stage)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         schema:
 *           type: string
 *         required: true
 *         description: Project ID
 *     responses:
 *       200:
 *         description: Timeline returned
 */
router.get(
  "/timeline/:projectId",
  loggedMiddleware,
  validate({ params: dashboardIdParamSchema }),
  dashboardController.getTimeline
);

/**
 * @swagger
 * /api/dashboard/overview/{projectId}:
 *   get:
 *     summary: Get dashboard overview (progress metrics)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         schema:
 *           type: string
 *         required: true
 *         description: Project ID
 *     responses:
 *       200:
 *         description: Overview returned
 */
router.get(
  "/overview/:projectId",
  loggedMiddleware,
  validate({ params: dashboardIdParamSchema }),
  dashboardController.getOverview
);
