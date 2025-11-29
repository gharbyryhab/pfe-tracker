// controllers/dashboard.js
import mongoose from "mongoose";
import { Meeting } from "../models/Meeting.js";
import { ReportVersion } from "../models/ReportVersion.js";
import { Validation } from "../models/Validation.js";
import Task from "../models/Task.js";
import { Sprint } from "../models/Sprint.js";
import { UserStory } from "../models/UserStory.js";


const makeEvent = (type, date, data) => ({ type, date, data });


export const getTimeline = async (req, res, next) => {
  const { projectId } = req.params;

  try {
    // 1) fetch sprints for the project
    const sprints = await Sprint.find({ projectId }).select("_id").lean();

    // 2) fetch user stories in those sprints
    const sprintIds = sprints.map((s) => s._id);
    const userStories = await UserStory.find({ sprintId: { $in: sprintIds } })
      .select("_id title sprintId")
      .lean();

    const userStoryIds = userStories.map((u) => u._id);

    // 3) fetch tasks for these user stories (only those tasks related to this project)
    const tasks = await Task.find({ userStory: { $in: userStoryIds } })
      .select("_id title status statusHistory assignedTo")
      .lean();

    // 4) Meetings (directly tied to project)
    const meetings = await Meeting.find({ projectId })
      .select("date subject agenda meetingSummary taskId reportVersionId")
      .lean();

    // 5) Report versions submitted for this project
    const reports = await ReportVersion.find({ projectId })
      .select("submissionDate title fileName versionNumber path")
      .lean();

    // 6) Validations tied to tasks in this project
    const validations = await Validation.find({
      taskId: { $in: tasks.map((t) => t._id) },
    })
      .select("status validationDate comment taskId supervisorId studentId")
      .lean();

    // Build timeline items
    const events = [];

    // Meetings -> normalize as MEETING
    meetings.forEach((m) => {
      events.push(
        makeEvent("MEETING", m.date || m._id.getTimestamp?.() || new Date(), {
          meetingId: m._id,
          subject: m.subject,
          agenda: m.agenda,
          meetingSummary: m.meetingSummary,
          taskId: m.taskId,
          reportVersionId: m.reportVersionId,
        })
      );
    });

    // Report submissions -> REPORT_SUBMISSION
    reports.forEach((r) => {
      events.push(
        makeEvent("REPORT_SUBMISSION", r.submissionDate || new Date(), {
          reportId: r._id,
          title: r.title,
          fileName: r.fileName,
          versionNumber: r.versionNumber,
          path: r.path,
        })
      );
    });

    // Status changes from task.statusHistory -> STATUS_CHANGE
    tasks.forEach((t) => {
      if (Array.isArray(t.statusHistory)) {
        t.statusHistory.forEach((h) => {
          // fallback to changedAt or Date.now
          const date =
            h.changedAt || h.changedAt === 0 ? h.changedAt : new Date();
          events.push(
            makeEvent("STATUS_CHANGE", date, {
              taskId: t._id,
              taskTitle: t.title,
              fromStatus: h.fromStatus,
              toStatus: h.toStatus,
              changedBy: h.changedBy,
              reason: h.reason,
            })
          );
        });
      }
    });

    // Validations -> VALIDATION
    validations.forEach((v) => {
      events.push(
        makeEvent("VALIDATION", v.validationDate || new Date(), {
          validationId: v._id,
          taskId: v.taskId,
          supervisorId: v.supervisorId,
          studentId: v.studentId,
          status: v.status,
          comment: v.comment,
        })
      );
    });

    // Sort events by date descending (newest first)
    events.sort((a, b) => new Date(b.date) - new Date(a.date));

    res.status(200).json({ timeline: events });
  } catch (e) {
    next(e);
  }
};


export const getOverview = async (req, res, next) => {
  const { projectId } = req.params;

  try {
    // 1) get sprints for project
    const sprints = await Sprint.find({ projectId }).select("_id name").lean();

    const sprintIds = sprints.map((s) => s._id);

    // 2) get user stories in those sprints
    const userStories = await UserStory.find({ sprintId: { $in: sprintIds } })
      .select("_id title sprintId")
      .lean();

    const userStoryIds = userStories.map((u) => u._id);

    // 3) get tasks in those user stories
    const tasks = await Task.find({ userStory: { $in: userStoryIds } })
      .select("_id title status userStory")
      .lean();

    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.status === "DONE").length;
    const standbyCount = tasks.filter((t) => t.status === "STANDBY").length;

    const projectProgress =
      totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 1000) / 10; // 1 decimal

    // 4) progress per sprint
    const sprintProgress = sprints.map((s) => {
      const usForSprint = userStories.filter(
        (u) => u.sprintId?.toString() === s._id.toString()
      );
      const usIds = usForSprint.map((u) => u._id.toString());
      const sprintTasks = tasks.filter((t) =>
        usIds.includes(t.userStory?.toString())
      );
      const total = sprintTasks.length;
      const done = sprintTasks.filter((t) => t.status === "DONE").length;
      const progress = total === 0 ? 0 : Math.round((done / total) * 1000) / 10;
      return {
        sprintId: s._id,
        sprintName: s.name,
        totalTasks: total,
        doneTasks: done,
        progress,
      };
    });

    // 5) progress per user story
    const userStoryProgress = userStories.map((u) => {
      const usTasks = tasks.filter(
        (t) => t.userStory?.toString() === u._id.toString()
      );
      const total = usTasks.length;
      const done = usTasks.filter((t) => t.status === "DONE").length;
      const progress = total === 0 ? 0 : Math.round((done / total) * 1000) / 10;
      return {
        userStoryId: u._id,
        title: u.title,
        totalTasks: total,
        doneTasks: done,
        progress,
      };
    });

    // 6) pending validations (for tasks in this project)
    const pendingValidations = await Validation.find({
      taskId: { $in: tasks.map((t) => t._id) },
      status: false,
    })
      .select("_id")
      .lean();

    // 7) last meetings & reports
    const lastMeetings = await Meeting.find({ projectId })
      .sort({ date: -1 })
      .limit(5)
      .lean();

    const lastReports = await ReportVersion.find({ projectId })
      .sort({ submissionDate: -1 })
      .limit(5)
      .lean();

    res.status(200).json({
      projectProgress,
      sprintProgress,
      userStoryProgress,
      standbyCount,
      pendingValidations: pendingValidations.length,
      lastMeetings,
      lastReports,
      totalTasks,
      doneTasks,
    });
  } catch (e) {
    next(e);
  }
};
