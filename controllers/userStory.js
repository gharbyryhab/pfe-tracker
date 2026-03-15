import { UserStory } from "../models/UserStory.js";
import { Sprint } from "../models/Sprint.js";
import { Project } from "../models/Project.js";
import { NotFoundError } from "../middlewares/errorHandler.js";

export const createUserStory = async (req, res, next) => {
  try {

    const { title, sprintId, startDate, endDate } = req.body;

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      throw new Error("startDate must be before endDate");
    }

    const sprint = await Sprint.findById(sprintId);
    if (!sprint) throw new NotFoundError("Sprint");

    const existing = await UserStory.findOne({
      title,
      sprintId,
    });

    if (existing) {
      throw new Error("UserStory title already exists in this sprint");
    }

    const model = await UserStory.create(req.body);

    res.status(201).json({
      model,
      message: "User Story created successfully",
    });

  } catch (e) {
    next(e);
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

    if (project.studentId.toString() !== userId.toString()) {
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
    
    if (project.studentId.toString() !== req.auth.userId.toString()) {
      return res.status(403).json({ message: "Unauthorized access" });
    }
    const { startDate, endDate, title } = req.body;

    if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
      throw new Error("startDate must be before endDate");
    }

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

    if (project.studentId.toString() !== req.auth.userId.toString()) {
      throw new Error("Unauthorized access");
    }

    const models = await UserStory.find({
      sprintId: req.params.sprintId,
    }).populate("sprintId");

    res.status(200).json({ models });

  } catch (e) {
    next(e);
  }
};