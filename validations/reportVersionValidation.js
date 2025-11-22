import Joi from "joi";

export const createReportVersionSchema = Joi.object({
  title: Joi.string().required().min(3).max(255),
  projectId: Joi.string().required().hex().length(24)
});

export const updateReportVersionSchema = Joi.object({
  title: Joi.string().min(3).max(255)
});

export const idParamSchema = Joi.object({
  reportId: Joi.string().hex().length(24)
});
export const projectIdParamSchema = Joi.object({
  projectId: Joi.string().hex().length(24).required()
});