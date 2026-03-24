import Joi from "joi";

const objectId = Joi.string().hex().length(24);

export const createMeetingSchema = Joi.object({
  date: Joi.date().min("now").required().messages({
    "date.base": "Meeting date is required",
    "date.min": "Cannot schedule a meeting in the past",
    "any.required": "Meeting date is required",
  }),

  subject: Joi.string().trim().min(3).max(200).required().messages({
    "string.min": "Subject must be at least 3 characters long",
    "string.max": "Subject cannot exceed 200 characters",
    "any.required": "Subject is required",
  }),

  agenda: Joi.string().trim().min(10).required().messages({
    "string.min": "Agenda must be at least 10 characters long",
    "any.required": "Agenda is required",
  }),

  meetingSummary: Joi.string().trim().allow("").default(""),

  // sprintId : obligatoire si userStoryId OU taskId est présent
  sprintId: objectId
    .when("userStoryId", {
      is: objectId.required(),
      then: Joi.required().messages({
        "any.required": "sprintId is required when userStoryId is provided",
      }),
    })
    .when("taskId", {
      is: objectId.required(),
      then: Joi.required().messages({
        "any.required": "sprintId is required when taskId is provided",
      }),
    })
    .allow(null)
    .default(null),

  // userStoryId : obligatoire si taskId est présent
  userStoryId: objectId
    .when("taskId", {
      is: objectId.required(),
      then: Joi.required().messages({
        "any.required": "userStoryId is required when taskId is provided",
      }),
    })
    .allow(null)
    .default(null),

  taskId: objectId.allow(null).default(null),

  reportVersionId: objectId.allow(null).default(null),
});


export const updateMeetingSchema = Joi.object({
  date: Joi.date().optional(),
  subject: Joi.string().trim().min(3).max(200).optional(),
  agenda: Joi.string().trim().min(10).optional(),
  meetingSummary: Joi.string().trim().allow("").optional(),

  // sprintId obligatoire si userStoryId OU taskId fourni dans le body
  sprintId: objectId
    .when("userStoryId", {
      is: objectId.required(),
      then: Joi.required().messages({
        "any.required": "sprintId is required when userStoryId is provided",
      }),
    })
    .when("taskId", {
      is: objectId.required(),
      then: Joi.required().messages({
        "any.required": "sprintId is required when taskId is provided",
      }),
    })
    .allow(null)
    .optional(),

  // userStoryId obligatoire si taskId fourni dans le body
  userStoryId: objectId
    .when("taskId", {
      is: objectId.required(),
      then: Joi.required().messages({
        "any.required": "userStoryId is required when taskId is provided",
      }),
    })
    .allow(null)
    .optional(),

  taskId: objectId.allow(null).optional(),

  reportVersionId: objectId.allow(null).optional(),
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