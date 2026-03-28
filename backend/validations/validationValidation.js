import Joi from "joi";

export const validateEntitySchema = Joi.object({
  isValid: Joi.boolean().required().messages({
    'boolean.base': 'Le statut de validation doit être un booléen',
    'any.required': 'Le statut de validation est requis'
  }),
  comment: Joi.string().trim().max(500).optional().allow(''),
  taskId: Joi.string().hex().length(24).optional(),
  reportVersionId: Joi.string().hex().length(24).optional(),
  userStoryId: Joi.string().hex().length(24).optional(),
  studentId: Joi.string().hex().length(24).required().messages({
    'any.required': "L'ID de l'étudiant est requis"
  }),
  meetingId: Joi.string().hex().length(24).optional().allow(null)
}).xor('taskId', 'reportVersionId', 'userStoryId')

export const validateTaskByCompanySchema = Joi.object({
  isValid: Joi.boolean().required(),
  comment: Joi.string().optional().allow(''),
  taskId: Joi.string().required(),
  studentId: Joi.string().optional(),
});

export const validationIdParamSchema = Joi.object({
  validationId: Joi.string().hex().length(24).required().messages({
    'any.required': "L'ID de validation est requis"
  })
});

export const studentIdParamSchema = Joi.object({
  studentId: Joi.string().hex().length(24).required().messages({
    'any.required': "L'ID de l'étudiant est requis"
  })
});

