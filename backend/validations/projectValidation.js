import Joi from "joi";

export const createProjectSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().allow(""),
  academicSupervisorId: Joi.string().hex().length(24).optional().allow(null),
  companySupervisorId: Joi.string().hex().length(24).optional().allow(null),
});

export const updateProjectSchema = Joi.object({
  title: Joi.string().trim().min(3).max(200),
  description: Joi.string().trim().allow(""),
  academicSupervisorId: Joi.string().hex().length(24).allow(null),
  companySupervisorId: Joi.string().hex().length(24).allow(null),
}).min(1);

export const idParamSchema = Joi.object({
  projectId: Joi.string().hex().length(24).required(),
});