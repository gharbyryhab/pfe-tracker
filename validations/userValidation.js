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
