import Joi from "joi";
const today = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};
// -----------------------------
// CREATE SPRINT
// -----------------------------
export const createSprintSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200).required(),
  description: Joi.string().trim().allow(""),
  startDate: Joi.date().min(today()).required(),
  endDate: Joi.date().greater(Joi.ref("startDate")).required(),
  projectId: Joi.string().hex().length(24).required(),
});


// -----------------------------
// UPDATE SPRINT
// -----------------------------
export const updateSprintSchema = Joi.object({
  name: Joi.string().trim().min(3).max(200),
  description: Joi.string().trim().allow(""),
  startDate: Joi.date().min(today()),
  endDate: Joi.date().greater(Joi.ref("startDate")),
}).min(1);

// -----------------------------
// VALIDATE sprintId in params
// -----------------------------
export const idParamSchema = Joi.object({
  sprintId: Joi.string().hex().length(24).required(),
})

// -----------------------------
// VALIDATE projectId for route /project/:projectId
// -----------------------------
export const projectIdParamSchema = Joi.object({
  projectId: Joi.string().hex().length(24).required(),
});
