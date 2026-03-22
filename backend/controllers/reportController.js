import { Sprint } from "../models/Sprint.js";
import { UserStory } from "../models/UserStory.js";
import Task from "../models/Task.js";
import { Project } from "../models/Project.js";
import { NotFoundError } from "../middlewares/errorHandler.js";

const formatTaskForReport = (task) => ({
  _id: task._id,
  title: task.title,
  description: task.description || "",
  status: task.status,
  priority: task.priority,
  startDate: task.startDate,
  endDate: task.endDate,
  isValidated: task.isValidated,
  assignedTo: task.assignedTo
    ? {
        _id: task.assignedTo._id,
        name: task.assignedTo.name,
        email: task.assignedTo.email,
      }
    : null,
});

export const generateSprintReport = async (req, res, next) => {
  try {
    const { sprintId } = req.params;

    const sprint = await Sprint.findById(sprintId);
    if (!sprint) throw new NotFoundError("Sprint");

    const userStories = await UserStory.find({ sprintId: sprint._id });
    const userStoryIds = userStories.map((us) => us._id);

    const tasks = await Task.find({ userStory: { $in: userStoryIds } }).populate(
      "assignedTo",
      "name email"
    );

    const tasksByUserStory = userStories.map((us) => ({
      _id: us._id,
      title: us.title,
      description: us.description || "",
      startDate: us.startDate || null,
      endDate: us.endDate || null,
      tasks: tasks
        .filter((task) => task.userStory.toString() === us._id.toString())
        .map(formatTaskForReport),
    }));

    res.status(200).json({
      model: {
        sprint: {
          _id: sprint._id,
          name: sprint.name,
          startDate: sprint.startDate || null,
          endDate: sprint.endDate || null,
        },
        userStories: tasksByUserStory,
      },
      message: "Sprint report generated successfully",
    });
  } catch (err) {
    next(err);
  }
};

export const generateProjectReport = async (req, res, next) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) throw new NotFoundError("Project");

    const sprints = await Sprint.find({ projectId }).sort({ createdAt: 1 });

    const sprintReports = [];

    for (const sprint of sprints) {
      const userStories = await UserStory.find({ sprintId: sprint._id });

      const userStoryReports = [];

      for (const us of userStories) {
        const tasks = await Task.find({ userStory: us._id }).populate(
          "assignedTo",
          "name email"
        );

        userStoryReports.push({
          _id: us._id,
          title: us.title,
          description: us.description || "",
          startDate: us.startDate || null,
          endDate: us.endDate || null,
          tasks: tasks.map(formatTaskForReport),
        });
      }

      sprintReports.push({
        _id: sprint._id,
        name: sprint.name,
        startDate: sprint.startDate || null,
        endDate: sprint.endDate || null,
        userStories: userStoryReports,
      });
    }

    res.status(200).json({
      model: {
        project: {
          _id: project._id,
          title: project.title,
          description: project.description || "",
        },
        sprints: sprintReports,
      },
      message: "Project report generated successfully",
    });
  } catch (err) {
    next(err);
  }
};