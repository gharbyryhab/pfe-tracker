import { Project } from "../models/Project.js";
import { Sprint } from "../models/Sprint.js"; 
import {UserStory} from "../models/UserStory.js";
import Task from "../models/Task.js";
import { User } from "../models/User.js";
import {
  NotFoundError,
  ConflictError,
  ForbiddenError,
} from "../middlewares/errorHandler.js";

export const createProject = async (req, res, next) => {
  try {
    const existingProject = await Project.findOne({ studentId: req.auth.userId });
    if (existingProject) {
      throw new ConflictError("Student already has a project");
    }

    const supervisorChecks = [];
    if (req.body.academicSupervisorId) {
      supervisorChecks.push(
        User.findById(req.body.academicSupervisorId).then((u) =>
          u ? null : "Academic supervisor"
        )
      );
    }
    if (req.body.companySupervisorId) {
      supervisorChecks.push(
        User.findById(req.body.companySupervisorId).then((u) =>
          u ? null : "Company supervisor"
        )
      );
    }

    if (supervisorChecks.length > 0) {
      const results = await Promise.all(supervisorChecks);
      const notFound = results.find((r) => r !== null);
      if (notFound) throw new NotFoundError(notFound);
    }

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
    const supervisorChecks = [];
    if (req.body.academicSupervisorId !== undefined) {
      supervisorChecks.push(
        User.findById(req.body.academicSupervisorId).then((u) =>
          u ? null : "Academic supervisor"
        )
      );
    }
    if (req.body.companySupervisorId !== undefined) {
      supervisorChecks.push(
        User.findById(req.body.companySupervisorId).then((u) =>
          u ? null : "Company supervisor"
        )
      );
    }

    if (supervisorChecks.length > 0) {
      const results = await Promise.all(supervisorChecks);
      const notFound = results.find((r) => r !== null);
      if (notFound) throw new NotFoundError(notFound);
    }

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

    const models = await Project.find(filter)
      .populate("studentId", "name email")
      .populate("academicSupervisorId", "name email")
      .populate("companySupervisorId", "name email");
    res.status(200).json({ models });
  } catch (e) {
    next(e);
  }
};

const hasProjectAccess = (model, userId) => {
  const uid = userId?.toString();
  return (
    model.studentId?.toString() === uid ||
    model.academicSupervisorId?.toString() === uid ||
    model.companySupervisorId?.toString() === uid
  );
};

export const findProjectById = async (req, res, next) => {
  try {
    const model = await Project.findById(req.params.projectId)
      .populate("studentId", "name email")
      .populate("academicSupervisorId", "name email")
      .populate("companySupervisorId", "name email");
    if (!model) throw new NotFoundError("Project");
    if (!hasProjectAccess(model, req.auth.userId)) {
      throw new ForbiddenError("Access denied");
    }
    res.status(200).json({ model });
  } catch (e) {
    next(e);
  }
};

export const deleteProject = async (req, res, next) => {
  try {
    const model = await Project.findById(req.params.projectId);
    if (!model) throw new NotFoundError("Project");
    if (!hasProjectAccess(model, req.auth.userId)) {
      throw new ForbiddenError("Access denied");
    }
    await Project.findByIdAndDelete(req.params.projectId);
    res.status(200).json({ message: "Project deleted successfully" });
  } catch (e) {
    next(e);
  }
};


export const getAcademicSupervisorStudentsProjects = async (req, res, next) => {
  try {
    const supervisorId = req.auth.userId;
    const projects = await Project.find({ academicSupervisorId: supervisorId })
      .populate("studentId", "name email"); 

    res.status(200).json({ models: projects });
  } catch (err) {
    next(err);
  }
};

export const getCompanySupervisorStudentsProjects = async (req, res, next) => {
  try {
    const supervisorId = req.auth.userId;
    const projects = await Project.find({ companySupervisorId: supervisorId })
      .populate("studentId", "name email"); 
    res.status(200).json({ models: projects });
  } catch (err) {
    next(err);
  }
};



export const getProjectTracking = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) throw new NotFoundError("Project");

    const sprints = await Sprint.find({ projectId }).lean();

    for (let sprint of sprints) {
      sprint.userStories = await UserStory.find({ sprintId: sprint._id }).lean();
      for (let us of sprint.userStories) {
        us.tasks = await Task.find({ userStory: us._id }).lean();
      }
    }

    res.status(200).json({ project, sprints });
  } catch (e) {
    next(e);
  }
};