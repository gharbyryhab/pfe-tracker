// validations/dashboardValidation.js
import Joi from "joi";

export const dashboardIdParamSchema = Joi.object({
  projectId: Joi.string().hex().length(24).required(),
});

export const timelineQuerySchema = Joi.object({
  month: Joi.alternatives()
    .try(
      Joi.number().integer().min(1).max(12),
      Joi.string().pattern(/^([1-9]|1[0-2])$/)
    )
    .optional(),
  year: Joi.alternatives()
    .try(
      Joi.number().integer().min(2000).max(2100),
      Joi.string().pattern(/^20[0-9]{2}$/)
    )
    .optional(),
});

export const journalQuerySchema = Joi.object({
  month: Joi.alternatives()
    .try(
      Joi.number().integer().min(1).max(12),
      Joi.string().pattern(/^([1-9]|1[0-2])$/)
    )
    .optional(),
  year: Joi.alternatives()
    .try(
      Joi.number().integer().min(2000).max(2100),
      Joi.string().pattern(/^20[0-9]{2}$/)
    )
    .optional(),
  projectId: Joi.string().hex().length(24).optional(),
});
