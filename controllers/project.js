import { Project } from "../models/Project.js";
import { NotFoundError } from "../middlewares/errorHandler.js";

export const createProject = async (req, res, next) => {
  try {
    const model = await Project.create({
      title: req.body.title,
      description: req.body.description,
      studentId: req.auth.userId,
      academicSupervisorId: req.body.academicSupervisorId,
      companySupervisorId: req.body.companySupervisorId,
    });
    res.status(201).json({ model, message: "Project created successfully" });
  } catch (e) {
    next(e);
  }
};

export const updateProject = async (req, res, next) => {
  try {
    const updates = {
      title: req.body.title,
      description: req.body.description,
      academicSupervisorId: req.body.academicSupervisorId,
      companySupervisorId: req.body.companySupervisorId,
    };

    Object.keys(updates).forEach(
      (k) => updates[k] === undefined && delete updates[k]
    );

    const model = await Project.findByIdAndUpdate(
      req.params.projectId,
      updates,
      {
        new: true,
        runValidators: true,
      }
    );
    if (!model) throw new NotFoundError("Project");
    res.status(200).json({ model, message: "Project updated successfully" });
  } catch (e) {
    next(e);
  }
};

export const findAllProjects = async (req, res, next) => {
  try {
    const { userId, role } = req.auth || {};
    let filter = {};

    if (role === "student") {
      filter = { studentId: userId };
    } else if (role === "academic_supervisor") {
      filter = { academicSupervisorId: userId };
    } else if (role === "company_supervisor") {
      filter = { companySupervisorId: userId };
    }

    const models = await Project.find(filter);
    res.status(200).json({ models });
  } catch (e) {
    next(e);
  }
};

export const findProjectById = async (req, res, next) => {
  try {
    const model = await Project.findById(req.params.projectId);
    if (!model) throw new NotFoundError("Project");
    res.status(200).json({ model });
  } catch (e) {
    next(e);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const model = await Project.findByIdAndDelete(req.params.projectId);
    if (!model) throw new NotFoundError("Project");
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (e) {
    next(e);
  }
};
