import express from "express";
import * as projectController from "../controllers/project.js";
import { validate } from "../middlewares/validate.js";
import {
  loggedMiddleware,
  isStudent,
  isAcademicSupervisor,
  isCompanySupervisor,
} from "../middlewares/auth.js";
import {
  createProjectSchema,
  updateProjectSchema,
  idParamSchema,
} from "../validations/projectValidation.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   - name: Projects
 *     description: Project management endpoints
 */

/**
 * @swagger
 * /api/projects:
 *   post:
 *     summary: Create a new project
 *     tags: [Projects]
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
 *               - description
 *               - academicSupervisorId
 *               - companySupervisorId
 *             properties:
 *               title:
 *                 type: string
 *                 example: "PFE Management System"
 *               description:
 *                 type: string
 *                 example: "A project tracking system similar to Jira."
 *               academicSupervisorId:
 *                 type: string
 *                 example: "673cc3c023ef4986589d2e4a"
 *               companySupervisorId:
 *                 type: string
 *                 example: "673bb2d1e1cb914b88f2c7fd"
 *     responses:
 *       201:
 *         description: Project created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   type: object
 *                   example:
 *                     _id: "673dd1c4d9a3c799d889152b"
 *                     title: "PFE Management System"
 *                     description: "A project tracking system"
 *                     studentId: "673bb2d1e1cb914b88f2c7fd"
 *                     academicSupervisorId: "673cc3c023ef4986589d2e4a"
 *                     companySupervisorId: "673bb2d1e1cb914b88f2c7fd"
 *                 message:
 *                   type: string
 *                   example: "Project created successfully"
 *       401:
 *         description: Unauthorized (missing or invalid token)
 *       403:
 *         description: Forbidden (only students can create projects)
 *       422:
 *         description: Validation error (invalid fields)
 */
router.post(
  "/",
  loggedMiddleware,
  isStudent,
  validate({ body: createProjectSchema }),
  projectController.createProject,
);

/**
 * @swagger
 * /api/projects/{projectId}:
 *   put:
 *     summary: Update a project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 */
router.put(
  "/:projectId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema, body: updateProjectSchema }),
  projectController.updateProject,
);

/**
 * @swagger
 * /api/projects:
 *   get:
 *     summary: List all projects
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 */
router.get("/", loggedMiddleware, projectController.findAllProjects);

/**
 * @swagger
 * /api/projects/{projectId}:
 *   get:
 *     summary: Get project by id
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 */
router.get(
  "/:projectId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema }),
  projectController.findProjectById,
);

/**
 * @swagger
 * /api/projects/{projectId}:
 *   delete:
 *     summary: Delete project
 *     tags: [Projects]
 *     security:
 *       - bearerAuth: []
 */
router.delete(
  "/:projectId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema }),
  projectController.deleteProject,
);

router.get(
  "/supervisor/academic/projects",
  loggedMiddleware,
  isAcademicSupervisor,
  projectController.getAcademicSupervisorStudentsProjects,
);

router.get(
  "/supervisor/company/projects",
  loggedMiddleware,
  isCompanySupervisor,
  projectController.getCompanySupervisorStudentsProjects,
);

router.get(
  "/:projectId/tracking",
  loggedMiddleware,
  validate({ params: idParamSchema }),
  projectController.getProjectTracking,
);
