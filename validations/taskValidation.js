import Joi from "joi";

export const createTaskSchema = {
  body: Joi.object({
    title: Joi.string().min(3).required(),
    description: Joi.string().allow(""),
    priority: Joi.string().valid("LOW", "MEDIUM", "HIGH").default("LOW"),
    userStory: Joi.string().required().label("UserStory ID"),
    assignedTo: Joi.string().required().label("Assigned User ID"),
  }),
};

export const updateTaskSchema = {
  body: Joi.object({
    title: Joi.string().min(3),
    description: Joi.string().allow(""),
    priority: Joi.string().valid("LOW", "MEDIUM", "HIGH"),
    assignedTo: Joi.string(),
  }),
};

export const changeStatusSchema = {
  body: Joi.object({
    newStatus: Joi.string()
      .valid("TODO", "IN_PROGRESS", "STANDBY", "DONE")
      .required(),
    reason: Joi.string().allow(""),
  }),
};
