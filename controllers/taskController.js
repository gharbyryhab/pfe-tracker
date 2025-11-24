import Task from "../models/Task.js";
import { TASK_STATUS } from "../models/StatusHistory.js";

import {
  NotFoundError,
  ValidationError,
} from "../middlewares/errorHandler.js";

/**
 * Créer une tâche
 */
export const createTask = async (req, res, next) => {
  try {
    const { title, description, priority, userStory, assignedTo } = req.body;

    if (!title || !userStory || !assignedTo) {
      throw new ValidationError("Missing required fields", [
        { field: "title/userStory/assignedTo", issue: "All are required" },
      ]);
    }

    const task = await Task.create({
      title,
      description,
      priority,
      userStory,
      assignedTo,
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

/**
 * Récupérer les tâches d’une user story
 */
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

/**
 * Récupérer une tâche
 */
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

/**
 * Modifier une tâche
 */
export const updateTask = async (req, res, next) => {
  try {
    const updates = {
      title: req.body.title,
      description: req.body.description,
      priority: req.body.priority,
      assignedTo: req.body.assignedTo,
    };

    Object.keys(updates).forEach(
      (key) => updates[key] === undefined && delete updates[key]
    );

    const model = await Task.findByIdAndUpdate(
      req.params.taskId,
      updates,
      { new: true, runValidators: true }
    );

    if (!model) throw new NotFoundError("Task");

    res.status(200).json({
      model,
      message: "Task updated successfully",
    });
  } catch (e) {
    next(e);
  }
};

/**
 * Supprimer une tâche
 */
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

/**
 * Changer le statut d’une tâche + historique
 */
export const changeTaskStatus = async (req, res, next) => {
  try {
    const { newStatus, reason } = req.body;

    if (!TASK_STATUS.includes(newStatus)) {
      throw new ValidationError("Invalid task status", [
        { field: "newStatus", issue: `Allowed: ${TASK_STATUS.join(", ")}` },
      ]);
    }

    const task = await Task.findById(req.params.taskId);

    if (!task) throw new NotFoundError("Task");

    const oldStatus = task.status;

    if (oldStatus === newStatus) {
      return res.status(200).json({
        model: task,
        message: "Status already set",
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
      message: "Status updated successfully",
    });
  } catch (e) {
    next(e);
  }
};

/**
 * Historique d’une tâche
 */
export const getTaskHistory = async (req, res, next) => {
  try {
    const model = await Task.findById(req.params.taskId)
      .select("title status statusHistory")
      .populate("statusHistory.changedBy", "name email role");

    if (!model) throw new NotFoundError("Task");

    res.status(200).json({ model });
  } catch (e) {
    next(e);
  }
};
