import express from "express";
import * as validationController from "../controllers/validationController.js";
import { validate } from "../middlewares/validate.js";
import { loggedMiddleware, isAcademicSupervisor, isCompanySupervisor } from "../middlewares/auth.js";
import {
  validateEntitySchema,
  validationIdParamSchema,
  studentIdParamSchema,
  validateTaskByCompanySchema
} from "../validations/validationValidation.js";

export const router = express.Router();

/**
 * @swagger
 * components:
 *   schemas:
 *     Validation:
 *       type: object
 *       required:
 *         - status
 *         - academicSupervisorId
 *         - studentId
 *       properties:
 *         _id:
 *           type: string
 *           description: ID auto-généré de la validation
 *         status:
 *           type: boolean
 *           description: Statut de validation (true=validé, false=invalidé)
 *         validationDate:
 *           type: string
 *           format: date-time
 *           description: Date de validation
 *         comment:
 *           type: string
 *           description: Commentaire du validateur
 *         taskId:
 *           type: string
 *           description: ID de la tâche validée
 *         reportVersionId:
 *           type: string
 *           description: ID de la version de rapport validée
 *         academicSupervisorId:
 *           type: string
 *           description: ID de l'encadrant universitaire
 *         studentId:
 *           type: string
 *           description: ID de l'étudiant
 *         meetingId:
 *           type: string
 *           description: ID de la réunion (optionnel)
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
 *   - name: Validations
 *     description: Gestion des validations
 */

/**
 * @swagger
 * /api/validations:
 *   post:
 *     summary: Valider une tâche ou un rapport (avec ou sans réunion)
 *     tags: [Validations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isValid
 *               - studentId
 *             properties:
 *               isValid:
 *                 type: boolean
 *                 example: true
 *               comment:
 *                 type: string
 *                 example: "Tâche bien réalisée"
 *               taskId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152b"
 *               reportVersionId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152c"
 *               studentId:
 *                 type: string
 *                 example: "673bb2d1e1cb914b88f2c7fd"
 *               meetingId:
 *                 type: string
 *                 example: "673dd1c4d9a3c799d889152d"
 *     responses:
 *       200:
 *         description: Entité validée avec succès
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   type: object
 *                   properties:
 *                     validation:
 *                       $ref: '#/components/schemas/Validation'
 *                     entity:
 *                       type: object
 *                       description: Tâche ou rapport validé
 *                     meeting:
 *                       type: object
 *                       properties:
 *                         isContentValidated:
 *                           type: boolean
 *                     context:
 *                       type: string
 *                       enum: [with_meeting, without_meeting]
 *                 message:
 *                   type: string
 *                   example: "tâche validée avec succès pendant la réunion"
 *       403:
 *         description: Accès refusé - Encadrant universitaire requis
 *       404:
 *         description: Tâche, rapport ou réunion non trouvé
 */
router.post(
  "/",
  loggedMiddleware,
  isAcademicSupervisor,
  validate({ body: validateEntitySchema }),
  validationController.validateEntity
);

/**
 * @swagger
 * /api/validations/company:
 *   post:
 *     summary: Valider une tâche par un superviseur d'entreprise
 *     tags: [Validations]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - isValid
 *               - taskId
 *             properties:
 *               isValid:
 *                 type: boolean
 *                 example: true
 *               comment:
 *                 type: string
 *                 example: "Tâche réalisée selon les spécifications"
 *               taskId:
 *                 type: string
 *                 required: true
 *                 example: "673dd1c4d9a3c799d889152b"
 *               studentId:
 *                 type: string
 *                 example: "673bb2d1e1cb914b88f2c7fd"
 *     responses:
 *       200:
 *         description: Tâche validée avec succès par le superviseur d'entreprise
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   type: object
 *                   properties:
 *                     validation:
 *                       $ref: '#/components/schemas/Validation'
 *                     task:
 *                       type: object
 *                       properties:
 *                         _id:
 *                           type: string
 *                         title:
 *                           type: string
 *                         isValidated:
 *                           type: boolean
 *                         companySupervisorId:
 *                           type: string
 *                         validationDate:
 *                           type: string
 *                           format: date-time
 *                 message:
 *                   type: string
 *                   example: "Tâche validée par le superviseur d'entreprise avec succès"
 *       403:
 *         description: Accès refusé - Superviseur d'entreprise requis
 *       404:
 *         description: Tâche non trouvée
 */
router.post(
  "/company",
  loggedMiddleware,
  isCompanySupervisor,
  validate({ body: validateTaskByCompanySchema }),
  validationController.validateTaskByCompany
);

/**
 * @swagger
 * /api/validations/student/{studentId}:
 *   get:
 *     summary: Obtenir toutes les validations d'un étudiant
 *     tags: [Validations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: studentId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Liste des validations
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/Validation'
 */
router.get(
  "/student/:studentId",
  loggedMiddleware,
  validate({ params: studentIdParamSchema }),
  validationController.getValidationsByStudent
);

/**
 * @swagger
 * /api/validations/{validationId}:
 *   get:
 *     summary: Obtenir une validation par ID
 *     tags: [Validations]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: validationId
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       200:
 *         description: Détails de la validation
 *       404:
 *         description: Validation non trouvée
 */
router.get(
  "/:validationId",
  loggedMiddleware,
  validate({ params: validationIdParamSchema }),
  validationController.getValidationById
);

export default router;