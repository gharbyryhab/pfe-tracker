import express from "express";
import * as userStoryController from "../controllers/userStory.js";
import { validate } from "../middlewares/validate.js";
import {
  createUserStorySchema,
  updateUserStorySchema,
} from "../validations/userStoryValidation.js";
import Joi from "joi";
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
 */
router.post(
  "/",
  validate({ body: createUserStorySchema }),
  userStoryController.createUserStory
);

/**
 * @swagger
 * /api/userstories:
 *   get:
 *     summary: Get all user stories
 *     tags: [UserStories]
 */
router.get("/", userStoryController.getAllUserStories);

/**
 * @swagger
 * /api/userstories/{userStoryId}:
 *   get:
 *     summary: Get a user story by ID
 *     tags: [UserStories]
 */
router.get(
  "/:userStoryId",
  validate({ params: Joi.object({ userStoryId: Joi.string().required() }) }),
  userStoryController.getUserStoryById
);

/**
 * @swagger
 * /api/userstories/{userStoryId}:
 *   put:
 *     summary: Update a user story
 *     tags: [UserStories]
 */
router.put(
  "/:userStoryId",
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
 */
router.delete(
  "/:userStoryId",
  validate({ params: Joi.object({ userStoryId: Joi.string().required() }) }),
  userStoryController.deleteUserStory
);
