import Joi from "joi";

export const signupSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required().messages({
    "any.required": "name is required",
  }),

  email: Joi.string().trim().lowercase().email().required(),

  password: Joi.string().min(8).max(100).required(),

  role: Joi.string()
    .valid("student", "academic_supervisor", "company_supervisor")
    .optional(),
});

export const loginSchema = Joi.object({
  email: Joi.string().trim().lowercase().email().required(),

  password: Joi.string().min(8).max(100).required(),
});

export const getAllUsersSchema = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string().valid("student", "academic_supervisor", "company_supervisor").optional(),
  search: Joi.string().trim().max(100).optional()
});

/** Self-service profile update (name + email only; role is not allowed). */
export const updateProfileSchema = Joi.object({
  name: Joi.string().trim().min(3).max(100).required(),
  email: Joi.string().trim().lowercase().email().required(),
});