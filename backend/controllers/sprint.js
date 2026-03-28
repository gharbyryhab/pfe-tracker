import { Sprint } from "../models/Sprint.js";
import { Project } from "../models/Project.js";
import { UserStory } from "../models/UserStory.js";
import Task from "../models/Task.js";
import { NotFoundError } from "../middlewares/errorHandler.js";

export const createSprint = async (req, res, next) => {
  try {
    const project = await Project.findById(req.body.projectId);
    if (!project) throw new NotFoundError("Project");

    const model = await Sprint.create({
      name:        req.body.name,
      description: req.body.description,
      startDate:   req.body.startDate,
      endDate:     req.body.endDate,
      projectId:   req.body.projectId,
    });

    res.status(201).json({ model, message: "Sprint created successfully" });
  } catch (e) {
    next(e);
  }
};

export const updateSprint = async (req, res, next) => {
  try {
    const updates = {
      name:        req.body.name,
      description: req.body.description,
      startDate:   req.body.startDate,
      endDate:     req.body.endDate,
    };

    Object.keys(updates).forEach(
      (k) => updates[k] === undefined && delete updates[k]
    );

    const model = await Sprint.findByIdAndUpdate(
      req.params.sprintId,
      updates,
      { new: true, runValidators: true }
    );

    if (!model) throw new NotFoundError("Sprint");

    res.status(200).json({ model, message: "Sprint updated successfully" });
  } catch (e) {
    next(e);
  }
};

export const findAllSprints = async (req, res, next) => {
  try {
    const models = await Sprint.find();
    res.status(200).json({ models });
  } catch (e) {
    next(e);
  }
};

export const findSprintById = async (req, res, next) => {
  try {
    const model = await Sprint.findById(req.params.sprintId);
    if (!model) throw new NotFoundError("Sprint");
    res.status(200).json({ model });
  } catch (e) {
    next(e);
  }
};

export const deleteSprint = async (req, res, next) => {
  try {
    const model = await Sprint.findByIdAndDelete(req.params.sprintId);
    if (!model) throw new NotFoundError("Sprint");
    res.status(200).json({ message: "Sprint deleted successfully" });
  } catch (e) {
    next(e);
  }
};

export const getSprintsByProjectId = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const sprints = await Sprint.find({ projectId });

    // Pour chaque sprint calculer progress basé sur les tâches
    const models = await Promise.all(
      sprints.map(async (sprint) => {

        // 1. Toutes les UserStories du sprint
        const userStories = await UserStory.find({ sprintId: sprint._id });

        // Pas de user stories → progress 0
        if (userStories.length === 0) {
          return {
            ...sprint.toObject(),
            totalTasks: 0,
            doneTasks:  0,
            progress:   0,
          };
        }

        // 2. Toutes les tâches de ces UserStories
        const userStoryIds = userStories.map((us) => us._id);
        const tasks = await Task.find({ userStory: { $in: userStoryIds } });

        const totalTasks = tasks.length;
        const doneTasks  = tasks.filter((t) => t.status === "DONE").length;
        const progress   = totalTasks === 0
          ? 0
          : Math.round((doneTasks / totalTasks) * 100);

        return {
          ...sprint.toObject(),
          totalTasks,
          doneTasks,
          progress,
        };
      })
    );

    res.status(200).json({ models });
  } catch (e) {
    next(e);
  }
};