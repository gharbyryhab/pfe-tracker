// validations/dashboardValidation.js
import Joi from "joi";

export const dashboardIdParamSchema = Joi.object({
  projectId: Joi.string().hex().length(24).required(),
});
