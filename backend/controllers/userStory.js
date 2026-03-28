import { UserStory } from "../models/UserStory.js";
import { Sprint } from "../models/Sprint.js";
import { Project } from "../models/Project.js";
import Task from "../models/Task.js";
import { NotFoundError } from "../middlewares/errorHandler.js";


export const createUserStory = async (req, res, next) => {
  try {
    const { startDate, endDate, sprintId } = req.body;

    //  Récupérer le sprint
    const sprint = await Sprint.findById(sprintId);
    if (!sprint) {
      return res.status(404).json({ message: "Sprint not found" });
    }

    const sprintStart = new Date(sprint.startDate);
    const sprintEnd = new Date(sprint.endDate);

    //  Vérification startDate
    if (startDate) {
      const start = new Date(startDate);
      if (start < sprintStart || start > sprintEnd) {
        return res.status(400).json({
          message: "startDate must be within sprint dates"
        });
      }
    }

    //  Vérification endDate
    if (endDate) {
      const end = new Date(endDate);
      if (end < sprintStart || end > sprintEnd) {
        return res.status(400).json({
          message: "endDate must be within sprint dates"
        });
      }
    }

    //  Création normale
    const userStory = await UserStory.create(req.body);

    res.status(201).json(userStory);
  } catch (err) {
    next(err);
  }
};


export const getUserStoryById = async (req, res, next) => {
  try {
    const userId = req.auth?.userId; 
    if (!userId) {
      return res.status(401).json({ message: "Unauthorized access" });
    }

    const model = await UserStory.findById(req.params.userStoryId).populate("sprintId");
    if (!model) return res.status(404).json({ message: "UserStory not found" });

    const sprint = await Sprint.findById(model.sprintId);
    if (!sprint) return res.status(404).json({ message: "Sprint not found" });

    const project = await Project.findById(sprint.projectId);
    if (!project) return res.status(404).json({ message: "Project not found" });

    const isAuthorized =
      project.studentId.toString() === userId.toString() ||
      project.academicSupervisorId?.toString() === userId.toString() ||
      project.companySupervisorId?.toString() === userId.toString();

    if (!isAuthorized) {
      return res.status(403).json({ message: "Unauthorized access" });
    }

    res.status(200).json({ model });

  } catch (e) {
    next(e);
  }
};


export const updateUserStory = async (req, res, next) => {
  try {

    const model = await UserStory.findById(req.params.userStoryId);
    if (!model) throw new NotFoundError("UserStory");

    const sprint = await Sprint.findById(model.sprintId);
    const project = await Project.findById(sprint.projectId);
    
    if (project.studentId.toString() !== req.auth?.userId.toString()) { 
      return res.status(403).json({ message: "Unauthorized access" });
    }

    const { startDate, endDate, title } = req.body;

    // Vérification startDate <= endDate
    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      throw new Error("startDate must be before endDate");
    }

    // Vérification dates dans le sprint
    const sprintStart = new Date(sprint.startDate);
    const sprintEnd = new Date(sprint.endDate);

    if (startDate) {
      const start = new Date(startDate);
      if (start < sprintStart || start > sprintEnd) {
        throw new Error("startDate must be within sprint dates");
      }
    }

    if (endDate) {
      const end = new Date(endDate);
      if (end < sprintStart || end > sprintEnd) {
        throw new Error("endDate must be within sprint dates");
      }
    }

    //  Vérification unicité title
    if (title) {
      const existing = await UserStory.findOne({
        title,
        sprintId: model.sprintId,
        _id: { $ne: model._id },
      });

      if (existing) {
        throw new Error("UserStory title already exists in this sprint");
      }
    }

    Object.assign(model, req.body);
    await model.save();

    res.status(200).json({
      model,
      message: "User Story updated successfully",
    });

  } catch (e) {
    next(e);
  }
};


export const deleteUserStory = async (req, res, next) => {
  try {

    const model = await UserStory.findById(req.params.userStoryId);

    if (!model) throw new NotFoundError("UserStory");

    const sprint = await Sprint.findById(model.sprintId);
    const project = await Project.findById(sprint.projectId);

    if (project.studentId.toString() !== req.auth.userId.toString()) {
      throw new Error("Unauthorized access");
    }

    await model.deleteOne();

    res.status(200).json({
      message: "User Story deleted successfully",
    });

  } catch (e) {
    next(e);
  }
};


export const getUserStoriesBySprint = async (req, res, next) => {
  try {

    const sprint = await Sprint.findById(req.params.sprintId);
    if (!sprint) throw new NotFoundError("Sprint");

    const project = await Project.findById(sprint.projectId);

    const isAuthorized =
      project.studentId.toString() === req.auth.userId.toString() ||
      project.academicSupervisorId?.toString() === req.auth.userId.toString() ||
      project.companySupervisorId?.toString() === req.auth.userId.toString();

    if (!isAuthorized) {
      throw new Error("Unauthorized access");
    }

    const models = await UserStory.find({
      sprintId: req.params.sprintId,
    }).populate("sprintId").lean();

    // Fetch tasks for all user stories in this sprint
    const userStoryIds = models.map(m => m._id);
    const allTasks = await Task.find({ userStory: { $in: userStoryIds } }).select("status userStory").lean();

    const modelsWithProgress = models.map(model => {
      const usTasks = allTasks.filter(t => t.userStory.toString() === model._id.toString());
      const totalTasks = usTasks.length;
      const doneTasks = usTasks.filter(t => t.status === "DONE").length;
      return {
        ...model,
        totalTasks,
        doneTasks,
        progress: totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 100)
      };
    });

    res.status(200).json({ models: modelsWithProgress });

  } catch (e) {
    next(e);
  }
};