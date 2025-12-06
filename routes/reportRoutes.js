import express from "express";
import { generateSprintReport, generateProjectReport } from "../controllers/reportController.js";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

export const router = express.Router();

const swaggerOptions = {
  definition: {
    openapi: "3.0.0",
    info: {
      title: "PFE Tracker API",
      version: "1.0.0",
      description: "API pour la gestion de projets PFE",
    },
  },
  apis: ["./routes/reportRoutes.js"], 
};

const swaggerSpec = swaggerJsdoc(swaggerOptions);

// Swagger Docs
router.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Route pour générer le rapport HTML de suivi par sprint
/**
 * @swagger
 * /api/reports/sprint/{sprintId}:
 *   get:
 *     summary: Générer un rapport pour un sprint spécifique
 *     parameters:
 *       - in: path
 *         name: sprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du sprint
 *     responses:
 *       200:
 *         description: Rapport de sprint généré avec succès
 *       404:
 *         description: Sprint non trouvé
 *       500:
 *         description: Erreur serveur
 */
router.get("/sprint/:sprintId", async (req, res, next) => {
  try {
    await generateSprintReport(req, res , next);
  } catch (e) {
    next(e);
  }
});

// Route pour générer le rapport global du projet
/**
 * @swagger
 * /api/reports/project/{projectId}:
 *   get:
 *     summary: Générer un rapport pour un projet complet
 *     parameters:
 *       - in: path
 *         name: projectId
 *         required: true
 *         schema:
 *           type: string
 *         description: ID du projet
 *     responses:
 *       200:
 *         description: Rapport global du projet généré avec succès
 *       404:
 *         description: Aucun sprint trouvé pour ce projet
 *       500:
 *         description: Erreur serveur
 */
router.get("/project/:projectId", async (req, res, next) => {
  try {
    await generateProjectReport(req, res , next );
  } catch (e) {
    next(e);
  }
});
