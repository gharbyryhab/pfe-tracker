import Joi from "joi";

const validateStartDate = (value, helpers) => {
  return value; 
};

const validateEndDate = (value, helpers) => {
  const end = new Date(value);
  end.setHours(0,0,0,0);

  const startDateValue = helpers.state.ancestors[0].startDate;
  const start = startDateValue ? new Date(startDateValue) : null;
  if (start) start.setHours(0,0,0,0);

  if (start && end < start) {
    return helpers.error("date.greater");
  }

  return value;
};

export const createUserStorySchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(""),
  priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").default("LOW"),
  startDate: Joi.date().custom(validateStartDate),
  endDate: Joi.date().custom(validateEndDate)
    .messages({
      "date.greater": "endDate must be after or equal to startDate"
    }),
  sprintId: Joi.string().hex().length(24).required(),
});

export const updateUserStorySchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().allow("").optional(),
  priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").optional(),
  startDate: Joi.date().custom(validateStartDate),
  endDate: Joi.date().custom(validateEndDate)
    .messages({
      "date.greater": "endDate must be after or equal to startDate"
    }),
  sprintId: Joi.string().optional(),
});