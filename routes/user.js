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
 *               - email
 *               - password
 *               - role
 *             properties:
 *               email:
 *                 type: string
 *                 format: email
 *                 example: "user@example.com"
 *               password:
 *                 type: string
 *                 minLength: 6
 *                 example: "mypassword123"
 *               role:
 *                 type: string
 *                 enum: ["admin", "user"]
 *                 default: "user"
 *                 example: "user"
 *     responses:
 *       201:
 *         description: User created successfully
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 model:
 *                   type: object
 *                   example:
 *                     _id: "65af7f9d29ae983d744aa91c"
 *                     email: "user@example.com"
 *                     role: "user"
 *                 message:
 *                   type: string
 *                   example: "success"
 *       422:
 *         description: Validation error (invalid email, password too short, invalid role)
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       409:
 *         description: User already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
 *       500:
 *         description: Server error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: "#/components/schemas/ErrorResponse"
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
