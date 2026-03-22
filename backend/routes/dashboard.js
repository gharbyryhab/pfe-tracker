// routes/dashboard.js
import express from "express";
import * as dashboardController from "../controllers/dashboard.js";
import { validate } from "../middlewares/validate.js";
import { loggedMiddleware } from "../middlewares/auth.js";
import {
  dashboardIdParamSchema,
  timelineQuerySchema,
  journalQuerySchema,
} from "../validations/dashboardValidation.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Dashboard
 *     description: Project dashboard endpoints
 */

/**
 * @swagger
 * /api/dashboard/projects:
 *   get:
 *     summary: Liste des projets (étudiant = son projet, superviseur = tous les projets de ses étudiants)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Liste des projets
 */
router.get("/projects", loggedMiddleware, dashboardController.getProjects);

/**
 * @swagger
 * /api/dashboard/journal:
 *   get:
 *     summary: Journal chronologique (étudiant = son projet, superviseur = tous les projets). Query: month, year, projectId (optionnel)
 *     tags: [Dashboard]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Journal retourné
 */
router.get(
  "/journal",
  loggedMiddleware,
  validate({ query: journalQuerySchema }),
  dashboardController.getJournal
);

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
  validate({
    params: dashboardIdParamSchema,
    query: timelineQuerySchema,
  }),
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
