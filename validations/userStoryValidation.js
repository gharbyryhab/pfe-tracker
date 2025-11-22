import Joi from "joi";

export const createUserStorySchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(""),
  priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").default("LOW"),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  sprintId: Joi.string().optional(), 
});

export const updateUserStorySchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().allow("").optional(),
  priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").optional(),
  startDate: Joi.date().optional(),
  endDate: Joi.date().optional(),
  status: Joi.string().optional(),
  sprintId: Joi.string().optional(),
});
