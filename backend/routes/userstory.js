import express from "express";
import * as userStoryController from "../controllers/userStory.js";
import { validate } from "../middlewares/validate.js";
import {
  createUserStorySchema,
  updateUserStorySchema,
} from "../validations/userStoryValidation.js";
import Joi from "joi";
import { isStudent, isStudentOrSupervisor, loggedMiddleware } from "../middlewares/auth.js";

export const router = express.Router();

/**
 * @swagger
 * tags:
 *   name: UserStories
 *   description: User story management
 */

/**
 * @swagger
 * /api/userstories:
 *   post:
 *     summary: Create a new user story
 *     tags: [UserStories]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       201:
 *         description: User story created successfully
 *       400:
 *         description: Validation error
 */
router.post(
  "/",
    loggedMiddleware,
    isStudent,
  validate({ body: createUserStorySchema }),
  userStoryController.createUserStory
);

/**
 * @swagger
 * /api/userstories/project/sprint/{sprintId}:
 *   get:
 *     summary: Get user stories by sprint ID
 *     tags: [UserStories]
 *     parameters:
 *       - in: path
 *         name: sprintId
 *         required: true
 *         schema:
 *           type: string
 *         description: Sprint ID
 *     responses:
 *       200:
 *         description: List of user stories for the sprint
 *       404:
 *         description: Sprint not found
 */
router.get(
  "/project/sprint/:sprintId",
    loggedMiddleware,
    isStudentOrSupervisor,
  validate({
    params: Joi.object({
      sprintId: Joi.string().required(),
    }),
  }),
  userStoryController.getUserStoriesBySprint
);

/**
 * @swagger
 * /api/userstories/{userStoryId}:
 *   get:
 *     summary: Get a user story by ID
 *     tags: [UserStories]
 *     parameters:
 *       - in: path
 *         name: userStoryId
 *         required: true
 *         schema:
 *           type: string
 *         description: User story ID
 *     responses:
 *       200:
 *         description: User story found
 *       404:
 *         description: User story not found
 */
router.get(
  "/:userStoryId",
    loggedMiddleware,
    isStudentOrSupervisor,
  validate({
    params: Joi.object({
      userStoryId: Joi.string().required(),
    }),
  }),
  userStoryController.getUserStoryById
);

/**
 * @swagger
 * /api/userstories/{userStoryId}:
 *   put:
 *     summary: Update a user story
 *     tags: [UserStories]
 *     parameters:
 *       - in: path
 *         name: userStoryId
 *         required: true
 *         schema:
 *           type: string
 *         description: User story ID
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *     responses:
 *       200:
 *         description: User story updated successfully
 *       404:
 *         description: User story not found
 */
router.put(
  "/:userStoryId",
    loggedMiddleware,
    isStudent,
  validate({
    params: Joi.object({ userStoryId: Joi.string().required() }),
    body: updateUserStorySchema,
  }),
  userStoryController.updateUserStory
);

/**
 * @swagger
 * /api/userstories/{userStoryId}:
 *   delete:
 *     summary: Delete a user story
 *     tags: [UserStories]
 *     parameters:
 *       - in: path
 *         name: userStoryId
 *         required: true
 *         schema:
 *           type: string
 *         description: User story ID
 *     responses:
 *       200:
 *         description: User story deleted successfully
 *       404:
 *         description: User story not found
 */
router.delete(
  "/:userStoryId",
    loggedMiddleware,
    isStudent,
  validate({
    params: Joi.object({
      userStoryId: Joi.string().required(),
    }),
  }),
  userStoryController.deleteUserStory
);
