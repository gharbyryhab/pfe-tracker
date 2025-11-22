import express from "express";
import * as reportVersionController from "../controllers/reportVersion.js";
import { validate } from "../middlewares/validate.js";
import { loggedMiddleware, isStudent } from "../middlewares/auth.js";
import {
  createReportVersionSchema,
  updateReportVersionSchema,
  idParamSchema,
  projectIdParamSchema,
} from "../validations/reportVersionValidation.js";


export const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: ReportVersions
 *     description: Report version management endpoints
 */

/**
 * @swagger
 * /api/report-versions:
 *   post:
 *     summary: Upload a new report version
 *     tags: [ReportVersions]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - title
 *               - projectId
 *             properties:
 *               title:
 *                 type: string
 *                 example: "Rapport PFE - Version Finale"
 *               projectId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152b"
 *     responses:
 *       201:
 *         description: Report version uploaded successfully
 */
router.post(
  "/",
  loggedMiddleware,
  isStudent,
  validate({ body: createReportVersionSchema }),
  reportVersionController.uploadReportVersion
);

/**
 * @swagger
 * /api/report-versions/project/{projectId}:
 *   get:
 *     summary: Get all report versions for a project
 *     tags: [ReportVersions]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: List of report versions
 */
router.get(
  "/project/:projectId",
  loggedMiddleware,
  validate({ params: projectIdParamSchema }),
  reportVersionController.getReportVersionsByProject
);

/**
 * @swagger
 * /api/report-versions/{reportId}:
 *   get:
 *     summary: Get report version by ID
 *     tags: [ReportVersions]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/:reportId",
  loggedMiddleware,
  validate({ params: idParamSchema }),
  reportVersionController.getReportVersionById
);

/**
 * @swagger
 * /api/report-versions/{reportId}:
 *   put:
 *     summary: Update a report version
 *     tags: [ReportVersions]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  "/:reportId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema, body: updateReportVersionSchema }),
  reportVersionController.updateReportVersion
);

/**
 * @swagger
 * /api/report-versions/{reportId}:
 *   delete:
 *     summary: Delete a report version
 *     tags: [ReportVersions]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
  "/:reportId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema }),
  reportVersionController.deleteReportVersion
);