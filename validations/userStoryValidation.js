import Joi from "joi";

const todayOnly = () => {
  const now = new Date();
  now.setHours(0,0,0,0);
  return now;
};

const validateStartDate = (value, helpers) => {
  const start = new Date(value);
  start.setHours(0,0,0,0);

  const today = todayOnly();

  if (start < today) {
    return helpers.error("date.min");
  }
  return value;
};

const validateEndDate = (value, helpers) => {
  const end = new Date(value);
  end.setHours(0,0,0,0);

  const today = todayOnly();
  const startDateValue = helpers.state.ancestors[0].startDate;
  const start = startDateValue ? new Date(startDateValue) : null;
  if (start) start.setHours(0,0,0,0);

  if (end < today) {
    return helpers.error("date.min");
  }

  if (start && end < start) {
    return helpers.error("date.greater");
  }

  return value;
};

export const createUserStorySchema = Joi.object({
  title: Joi.string().required(),
  description: Joi.string().allow(""),
  priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").default("LOW"),
  startDate: Joi.date().custom(validateStartDate)
    .messages({ "date.min": "startDate cannot be in the past" }),
  endDate: Joi.date().custom(validateEndDate)
    .messages({
      "date.min": "endDate cannot be in the past",
      "date.greater": "endDate must be after or equal to startDate"
    }),
  sprintId: Joi.string().hex().length(24).required(),
});

export const updateUserStorySchema = Joi.object({
  title: Joi.string().optional(),
  description: Joi.string().allow("").optional(),
  priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").optional(),
  startDate: Joi.date().custom(validateStartDate)
    .messages({ "date.min": "startDate cannot be in the past" }),
  endDate: Joi.date().custom(validateEndDate)
    .messages({
      "date.min": "endDate cannot be in the past",
      "date.greater": "endDate must be after or equal to startDate"
    }),
  sprintId: Joi.string().optional(),
});