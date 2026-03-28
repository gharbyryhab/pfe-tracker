import express from "express";
import * as userController from "../controllers/user.js";
import { validate } from "../middlewares/validate.js";
import { signupSchema, loginSchema } from "../validations/userValidation.js";
import {
  getAllUsersSchema,
  updateProfileSchema,
} from "../validations/userValidation.js";
import { uploadPhoto } from "../middlewares/upload.js";
import { loggedMiddleware } from "../middlewares/auth.js";

export const router = express.Router();

/**
 * @swagger
 * /api/users/auth/signup:
 *   post:
 *     summary: Create a new user account
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - name
 *               - email
 *               - password
 *               - role
 *             properties:
 *               name:
 *                 type: string
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 example: "mypassword123"
 *               role:
 *                 type: string
 *                 enum: ["student", "academic_supervisor", "company_supervisor"]
 *                 example: "student"
 */
router.post(
  "/auth/signup",
  uploadPhoto.single("photo"),
  validate({ body: signupSchema }),
  userController.signup
);

/**
 * @swagger
 * /api/users/auth/login:
 *   post:
 *     summary: Login user
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - email
 *               - password
 *             properties:
 *               email:
 *                 type: string
 *                 example: "admin@gmail.com"
 *               password:
 *                 type: string
 *                 example: "12345678"
 *     responses:
 *       200:
 *         description: Login success
 *       401:
 *         description: Invalid credentials
 *       422:
 *         description: Validation error
 */
router.post(
  "/auth/login",
  validate({ body: loginSchema }),
  userController.login
);

router.get("/me", loggedMiddleware, userController.getCurrentUser);
router.patch(
  "/me",
  loggedMiddleware,
  validate({ body: updateProfileSchema }),
  userController.updateCurrentUserProfile
);

/**
 * @swagger
 * /api/users:
 *   get:
 *     summary: Récupérer tous les utilisateurs
 *     tags: [Users]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema:
 *           type: integer
 *           default: 1
 *         description: Numéro de page
 *       - in: query
 *         name: limit
 *         schema:
 *           type: integer
 *           default: 10
 *         description: Nombre d'utilisateurs par page
 *       - in: query
 *         name: role
 *         schema:
 *           type: string
 *           enum: [student, academic_supervisor, company_supervisor]
 *         description: Filtrer par rôle
 *       - in: query
 *         name: search
 *         schema:
 *           type: string
 *         description: Rechercher par nom ou email
 *     responses:
 *       200:
 *         description: Liste des utilisateurs
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   type: array
 *                   items:
 *                     $ref: '#/components/schemas/User'
 *                 pagination:
 *                   type: object
 *                   properties:
 *                     currentPage:
 *                       type: integer
 *                     totalPages:
 *                       type: integer
 *                     totalUsers:
 *                       type: integer
 *                     hasNext:
 *                       type: boolean
 *                     hasPrev:
 *                       type: boolean
 *       401:
 *         description: Non authentifié
 *       500:
 *         description: Erreur serveur
 */
router.get(
  "/",
  userController.getAllUsers
);
router.put(
  "/profile/photo",
  loggedMiddleware,
  uploadPhoto.single("photo"),
  userController.uploadProfilePhoto
);