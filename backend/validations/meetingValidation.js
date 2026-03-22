import Joi from "joi";

export const createMeetingSchema = Joi.object({
  date: Joi.date().required().messages({
    'date.base': 'La date de la réunion est requise',
    'any.required': 'La date de la réunion est obligatoire'
  }),
  subject: Joi.string().trim().min(3).max(200).required().messages({
    'string.min': 'Le sujet doit contenir au moins 3 caractères',
    'string.max': 'Le sujet ne peut pas dépasser 200 caractères',
    'any.required': 'Le sujet est obligatoire'
  }),
  agenda: Joi.string().trim().min(10).required().messages({
    'string.min': "L'ordre du jour doit contenir au moins 10 caractères",
    'any.required': "L'ordre du jour est obligatoire"
  }),
  meetingSummary: Joi.string().trim().allow('').default(''),
  taskId: Joi.string().hex().length(24).allow(null).default(null),
  userStoryId: Joi.string().hex().length(24).allow(null).default(null),
  reportVersionId: Joi.string().hex().length(24).allow(null).default(null),
  projectId: Joi.string().hex().length(24).required().messages({
    'any.required': "L'ID du projet est obligatoire"
  })
});

export const updateMeetingSchema = Joi.object({
  date: Joi.date().optional(),
  subject: Joi.string().trim().min(3).max(200).optional(),
  agenda: Joi.string().trim().min(10).optional(),
  meetingSummary: Joi.string().trim().allow('').optional(),
  taskId: Joi.string().hex().length(24).allow(null).optional(),
  userStoryId: Joi.string().hex().length(24).allow(null).optional(),
  reportVersionId: Joi.string().hex().length(24).allow(null).optional(),
}).min(1);

export const completeMeetingSchema = Joi.object({
  meetingSummary: Joi.string().trim().min(10).required().messages({
    'string.min': 'Le compte-rendu doit contenir au moins 10 caractères',
    'any.required': 'Le compte-rendu est obligatoire'
  })
});

export const idParamSchema = Joi.object({
  meetingId: Joi.string().hex().length(24).required().messages({
    'string.hex': "L'ID de la réunion doit être un ID MongoDB valide",
    'string.length': "L'ID de la réunion doit contenir 24 caractères",
    'any.required': "L'ID de la réunion est requis"
  })
});

export const projectIdParamSchema = Joi.object({
  projectId: Joi.string().hex().length(24).required().messages({
    'any.required': "L'ID du projet est requis"
  })
});