import Task from "../models/Task.js";
import { UserStory } from "../models/UserStory.js";
import { TASK_STATUS } from "../models/StatusHistory.js";

import {
  ConflictError,
  NotFoundError,
  ValidationError,
} from "../middlewares/errorHandler.js";

const normalizeToStartOfDay = (dateValue) => {
  const date = new Date(dateValue);
  date.setHours(0, 0, 0, 0);
  return date;
};

const validateTaskDates = (startDate, endDate) => {
  if (!startDate || !endDate) {
    throw new ValidationError("startDate and endDate are required", [
      { field: "startDate/endDate", issue: "Both fields are required" },
    ]);
  }

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
    throw new ValidationError("Invalid task dates", [
      {
        field: "startDate/endDate",
        issue: "Dates must use a valid ISO format",
      },
    ]);
  }

  const today = normalizeToStartOfDay(new Date());
  const normalizedStart = normalizeToStartOfDay(start);
  const normalizedEnd = normalizeToStartOfDay(end);

  if (normalizedStart < today) {
    throw new ValidationError("Invalid startDate", [
      {
        field: "startDate",
        issue: "startDate must be today or a future date",
      },
    ]);
  }

  if (normalizedEnd < today) {
    throw new ValidationError("Invalid endDate", [
      {
        field: "endDate",
        issue: "endDate must be today or a future date",
      },
    ]);
  }

  if (start >= end) {
    throw new ValidationError("Invalid task dates", [
      {
        field: "startDate/endDate",
        issue: "startDate must be earlier than endDate",
      },
    ]);
  }
};

const validateTaskDatesInsideUserStory = async (
  userStoryId,
  startDate,
  endDate
) => {
  const userStory = await UserStory.findById(userStoryId);

  if (!userStory) {
    throw new NotFoundError("UserStory");
  }

  if (!userStory.startDate || !userStory.endDate) {
    throw new ValidationError("UserStory dates are required", [
      {
        field: "userStory",
        issue: "The selected user story must have startDate and endDate",
      },
    ]);
  }

  const taskStart = normalizeToStartOfDay(startDate);
  const taskEnd = normalizeToStartOfDay(endDate);
  const userStoryStart = normalizeToStartOfDay(userStory.startDate);
  const userStoryEnd = normalizeToStartOfDay(userStory.endDate);

  if (taskStart < userStoryStart || taskEnd > userStoryEnd) {
    throw new ValidationError(
      "Task dates must be inside the user story date interval",
      [
        {
          field: "startDate/endDate",
          issue:
            "Task startDate and endDate must be between the userStory startDate and endDate",
        },
      ]
    );
  }
};

const ensureUniqueTaskTitleInUserStory = async (
  title,
  userStory,
  excludedTaskId = null
) => {
  if (!title || !userStory) return;

  const trimmedTitle = title.trim();
  const escapedTitle = trimmedTitle.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const titleRegex = new RegExp(`^${escapedTitle}$`, "i");

  const existingTask = await Task.findOne({
    userStory,
    title: titleRegex,
    ...(excludedTaskId ? { _id: { $ne: excludedTaskId } } : {}),
  });

  if (existingTask) {
    throw new ConflictError("Task title already exists in this user story", [
      {
        field: "title",
        issue: "A task with the same title already exists in this user story",
      },
    ]);
  }
};

export const createTask = async (req, res, next) => {
  try {
    const {
      title,
      description,
      priority,
      userStory,
      assignedTo,
      startDate,
      endDate,
    } = req.body;

    if (!title || !userStory || !assignedTo || !startDate || !endDate) {
      throw new ValidationError("Missing required fields", [
        {
          field: "title/userStory/assignedTo/startDate/endDate",
          issue: "All required fields must be provided",
        },
      ]);
    }

    validateTaskDates(startDate, endDate);
    await validateTaskDatesInsideUserStory(userStory, startDate, endDate);
    await ensureUniqueTaskTitleInUserStory(title, userStory);

    const task = await Task.create({
      title: title.trim(),
      description,
      priority,
      userStory,
      assignedTo,
      startDate,
      endDate,
      status: "TODO",
      statusHistory: [
        {
          fromStatus: null,
          toStatus: "TODO",
          changedBy: req.auth.userId,
          reason: "Task creation",
        },
      ],
    });

    res.status(201).json({
      model: task,
      message: "Task created successfully",
    });
  } catch (e) {
    next(e);
  }
};

export const getTasksByUserStory = async (req, res, next) => {
  try {
    const tasks = await Task.find({
      userStory: req.params.userStoryId,
    }).populate("assignedTo", "name email role");

    res.status(200).json({ models: tasks });
  } catch (e) {
    next(e);
  }
};

export const getTaskById = async (req, res, next) => {
  try {
    const model = await Task.findById(req.params.taskId).populate(
      "assignedTo",
      "name email role"
    );

    if (!model) throw new NotFoundError("Task");

    res.status(200).json({ model });
  } catch (e) {
    next(e);
  }
};

export const updateTask = async (req, res, next) => {
  try {
    const model = await Task.findById(req.params.taskId);

    if (!model) throw new NotFoundError("Task");

    const nextTitle = req.body.title?.trim() ?? model.title;
    const nextStartDate = req.body.startDate ?? model.startDate;
    const nextEndDate = req.body.endDate ?? model.endDate;

    validateTaskDates(nextStartDate, nextEndDate);
    await validateTaskDatesInsideUserStory(
      model.userStory,
      nextStartDate,
      nextEndDate
    );
    await ensureUniqueTaskTitleInUserStory(
      nextTitle,
      model.userStory,
      model._id
    );

    const updates = {
      title: req.body.title !== undefined ? req.body.title.trim() : undefined,
      description: req.body.description,
      priority: req.body.priority,
      assignedTo: req.body.assignedTo,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
    };

    Object.keys(updates).forEach(
      (key) => updates[key] === undefined && delete updates[key]
    );

    Object.assign(model, updates);
    await model.save();

    res.status(200).json({
      model,
      message: "Task updated successfully",
    });
  } catch (e) {
    next(e);
  }
};

export const deleteTask = async (req, res, next) => {
  try {
    const model = await Task.findByIdAndDelete(req.params.taskId);

    if (!model) throw new NotFoundError("Task");

    res.status(200).json({
      message: "Task deleted successfully",
    });
  } catch (e) {
    next(e);
  }
};

export const changeTaskStatus = async (req, res, next) => {
  try {
    const { newStatus, reason } = req.body;

    if (!TASK_STATUS.includes(newStatus)) {
      throw new ValidationError("Invalid task status", [
        {
          field: "newStatus",
          issue: `Allowed values: ${TASK_STATUS.join(", ")}`,
        },
      ]);
    }

    const task = await Task.findById(req.params.taskId);

    if (!task) throw new NotFoundError("Task");

    const oldStatus = task.status;

    if (oldStatus === newStatus) {
      return res.status(200).json({
        model: task,
        message: "Status is already set to this value",
      });
    }

    task.status = newStatus;

    task.statusHistory.push({
      fromStatus: oldStatus,
      toStatus: newStatus,
      changedBy: req.auth.userId,
      reason,
    });

    await task.save();

    res.status(200).json({
      model: task,
      message: "Task status updated successfully",
    });
  } catch (e) {
    next(e);
  }
};

export const getTaskHistory = async (req, res, next) => {
  try {
    const model = await Task.findById(req.params.taskId)
      .select("title startDate endDate status statusHistory")
      .populate("statusHistory.changedBy", "name email role");

    if (!model) throw new NotFoundError("Task");

    res.status(200).json({ model });
  } catch (e) {
    next(e);
  }
};