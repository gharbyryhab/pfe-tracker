import express from "express";
import * as meetingController from "../controllers/meetingController.js";
import { validate } from "../middlewares/validate.js";
import {
  loggedMiddleware,
  isStudent,
  forbidCompanySupervisor,
} from "../middlewares/auth.js";
import {
  createMeetingSchema,
  updateMeetingSchema,
  completeMeetingSchema,
  idParamSchema,
  projectIdParamSchema,
} from "../validations/meetingValidation.js";

export const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Meeting:
 *       type: object
 *       required:
 *         - date
 *         - subject
 *         - agenda
 *         - projectId
 *       properties:
 *         _id:
 *           type: string
 *           description: ID auto-généré de la réunion
 *         date:
 *           type: string
 *           format: date-time
 *           description: Date et heure de la réunion
 *         subject:
 *           type: string
 *           description: Sujet de la réunion
 *         agenda:
 *           type: string
 *           description: Ordre du jour
 *         meetingSummary:
 *           type: string
 *           description: Compte-rendu de la réunion
 *         isContentValidated:
 *           type: boolean
 *           description: Statut de validation du contenu
 *         academicSupervisorId:
 *           type: string
 *           description: ID de l'encadrant universitaire
 *         validationDate:
 *           type: string
 *           format: date-time
 *           description: Date de validation
 *         taskId:
 *           type: string
 *           description: ID de la tâche liée
 *         userStoryId:
 *           type: string
 *           description: ID de la user story liée
 *         reportVersionId:
 *           type: string
 *           description: ID de la version de rapport liée
 *         projectId:
 *           type: string
 *           description: ID du projet
 *         createdBy:
 *           type: string
 *           description: ID du créateur (étudiant)
 *         createdAt:
 *           type: string
 *           format: date-time
 *         updatedAt:
 *           type: string
 *           format: date-time
 */

/**
 * @swagger
 * tags:
 *   - name: Meetings
 *     description: Gestion des réunions
 */

/**
 * @swagger
 * /api/meetings:
 *   post:
 *     summary: Créer une nouvelle réunion
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - date
 *               - subject
 *               - agenda
 *               - projectId
 *             properties:
 *               date:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-01-15T10:00:00.000Z"
 *               subject:
 *                 type: string
 *                 example: "Revue du sprint 1"
 *               agenda:
 *                 type: string
 *                 example: "Revue des user stories complétées, planification du sprint suivant"
 *               meetingSummary:
 *                 type: string
 *                 example: ""
 *               taskId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152b"
 *               userStoryId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152c"
 *               reportVersionId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152d"
 *               projectId:
 *                 type: string
 *                 example: "673cc3c023ef4986589d2e4a"
 *     responses:
 *       201:
 *         description: Réunion créée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   $ref: '#/components/schemas/Meeting'
 *                 message:
 *                   type: string
 *                   example: "Réunion créée avec succès"
 *       401:
 *         description: Non authentifié
 *       403:
 *         description: Accès refusé - Étudiant requis
 *       422:
 *         description: Erreur de validation
 */
router.post(
  "/",
  loggedMiddleware,
  isStudent,
  validate({ body: createMeetingSchema }),
  meetingController.createMeeting
);

/**
 * @swagger
 * /api/meetings/project/{projectId}:
 *   get:
 *     summary: Obtenir toutes les réunions d'un projet
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du projet
 *     responses:
 *       200:
 *         description: Liste des réunions
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Meeting'
 */
router.get(
  "/project/:projectId",
  loggedMiddleware,
  forbidCompanySupervisor,
  validate({ params: projectIdParamSchema }),
  meetingController.getMeetingsByProject
);

// Student → pas besoin de projectId
router.get(
  "/my-meetings",
  loggedMiddleware,
  isStudent,
  meetingController.getMyMeetings
);

// Added By Ghaya - Get sprints of student without projetID

router.get(
  "/my-sprints",
  loggedMiddleware,
  isStudent,
  meetingController.getMySprints
);

// Added By Ghaya - Get report versions of student without projetID
router.get(
  "/my-reportVersions",
  loggedMiddleware,
  isStudent,
  meetingController.getMyReportVersions
);

/**
 * @swagger
 * /api/meetings/{meetingId}:
 *   get:
 *     summary: Obtenir une réunion par ID
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: meetingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détails de la réunion
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   $ref: '#/components/schemas/Meeting'
 *       404:
 *         description: Réunion non trouvée
 */
router.get(
  "/:meetingId",
  loggedMiddleware,
  forbidCompanySupervisor,
  validate({ params: idParamSchema }),
  meetingController.getMeetingById
);
// routes/meetingRoutes.js
/**
 * @swagger
 * /api/meetings/{meetingId}:
 *   put:
 *     summary: Modifier une réunion
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: meetingId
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
 *               date:
 *                 type: string
 *                 format: date-time
 *                 example: "2025-01-15T10:00:00.000Z"
 *               subject:
 *                 type: string
 *                 example: "Revue du sprint 1 mise à jour"
 *               agenda:
 *                 type: string
 *                 example: "Revue des user stories complétées, planification du sprint suivant, discussion sur les défis techniques"
 *               meetingSummary:
 *                 type: string
 *                 example: "Réunion productive avec validation des tâches"
 *               taskId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152b"
 *               userStoryId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152c"
 *               reportVersionId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152d"
 *     responses:
 *       200:
 *         description: Réunion modifiée avec succès
 *       403:
 *         description: Seul le créateur peut modifier la réunion
 *       404:
 *         description: Réunion non trouvée
 */
router.put(
  "/:meetingId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema, body: updateMeetingSchema }),
  meetingController.updateMeeting
);

/**
 * @swagger
 * /api/meetings/{meetingId}/complete:
 *   patch:
 *     summary: Compléter le compte-rendu d'une réunion
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: meetingId
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - meetingSummary
 *             properties:
 *               meetingSummary:
 *                 type: string
 *                 example: "Réunion productive, toutes les tâches ont été revues"
 *     responses:
 *       200:
 *         description: Compte-rendu complété avec succès
 */
router.patch(
  "/:meetingId/complete",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema, body: completeMeetingSchema }),
  meetingController.completeMeeting
);

/**
 * @swagger
 * /api/meetings/{meetingId}:
 *   delete:
 *     summary: Supprimer une réunion
 *     tags: [Meetings]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: meetingId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Réunion supprimée avec succès
 *       403:
 *         description: Seul le créateur peut supprimer la réunion
 *       404:
 *         description: Réunion non trouvée
 */
router.delete(
  "/:meetingId",
  loggedMiddleware,
  isStudent,
  validate({ params: idParamSchema }),
  meetingController.deleteMeeting
);


export default router;