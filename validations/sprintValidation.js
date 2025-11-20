import Joi from "joi";

export const createSprintSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().allow(""),
  startDate: Joi.date().required(),
  endDate: Joi.date().greater(Joi.ref("startDate")).required(), // end > start
  projectId: Joi.string().hex().length(24).required(),
});

export const updateSprintSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200),
  description: Joi.string().trim().allow(""),
  startDate: Joi.date(),
  endDate: Joi.date().greater(Joi.ref("startDate")),
  projectId: Joi.string().hex().length(24),
}).min(1);

export const idParamSchema = Joi.object({
  sprintId: Joi.string().hex().length(24).required(),
});
