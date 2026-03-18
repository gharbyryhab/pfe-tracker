import { Sprint } from "../models/Sprint.js";
import { Project } from "../models/Project.js";
import { NotFoundError } from "../middlewares/errorHandler.js";

export const createSprint = async (req, res, next) => {
  try {
    // Vérification que le projet existe
    const project = await Project.findById(req.body.projectId);
    if (!project) throw new NotFoundError("Project");

    const model = await Sprint.create({
      name: req.body.name,
      description: req.body.description,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      projectId: req.body.projectId,
    });

    res.status(201).json({ model, message: "Sprint created successfully" });
  } catch (e) {
    next(e);
  }
};

export const updateSprint = async (req, res, next) => {
  try {
    // Vérification que le projet existe si projectId est fourni
    if (req.body.projectId) {
      const project = await Project.findById(req.body.projectId);
      if (!project) throw new NotFoundError("Project");
    }

    const updates = {
      name: req.body.name,
      description: req.body.description,
      startDate: req.body.startDate,
      endDate: req.body.endDate,
      projectId: req.body.projectId,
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
    const projectId = req.params.projectId;

    const models = await Sprint.find({ projectId });

    if (!models || models.length === 0)
      throw new NotFoundError("No sprints found for this project");

    res.status(200).json({ models });
  } catch (e) {
    next(e);
  }
};


