import Joi from "joi";

export const createReportVersionSchema = Joi.object({
  title: Joi.string().required().min(3).max(255),
  projectId: Joi.string().required().hex().length(24),
  fileName: Joi.string().optional().min(1).max(100).pattern(/^[a-zA-Z0-9\s\-_.]+$/).messages({
    'string.pattern.base': 'File name can only contain letters, numbers, spaces, dashes, underscores and dots'
  })  
});

export const updateReportVersionSchema = Joi.object({
  title: Joi.string().min(3).max(255),
  fileName: Joi.string().optional().min(1).max(100).pattern(/^[a-zA-Z0-9\s\-_.]+$/)
});

export const idParamSchema = Joi.object({
  reportId: Joi.string().hex().length(24).required()
    .messages({
      'string.length': 'Report ID must be exactly 24 characters long',
      'string.hex': 'Report ID must be a valid hexadecimal string'
    })
});

export const projectIdParamSchema = Joi.object({
  projectId: Joi.string().hex().length(24).required()
    .messages({
      'string.length': 'Project ID must be exactly 24 characters long',
      'string.hex': 'Project ID must be a valid hexadecimal string'
    })
});