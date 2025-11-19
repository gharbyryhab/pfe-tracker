import express from "express";
import * as userController from "../controllers/user.js";
import { validate } from "../middlewares/validate.js";
import { signupSchema, loginSchema } from "../validations/userValidation.js";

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
