// controllers/dashboard.js
import mongoose from "mongoose";
import { Meeting } from "../models/Meeting.js";
import { ReportVersion } from "../models/ReportVersion.js";
import { Validation } from "../models/Validation.js";
import { Project } from "../models/Project.js";
import Task from "../models/Task.js";
import { Sprint } from "../models/Sprint.js";
import { UserStory } from "../models/UserStory.js";

const makeEvent = (type, date, data) => ({ type, date, data });

/**
 * Construit les événements du journal pour une liste de projets
 * @param {{ includeMeetings?: boolean }} [options] — company_supervisor: includeMeetings false
 */
async function buildJournalEvents(projectIds, month, year, options = {}) {
  const includeMeetings = options.includeMeetings !== false;
  const pids = projectIds.map((id) =>
    typeof id === "string" ? new mongoose.Types.ObjectId(id) : id
  );

  let dateFilter = {};
  const mRaw = month != null && month !== "" ? parseInt(month, 10) : NaN;
  const yRaw = year != null && year !== "" ? parseInt(year, 10) : NaN;
  const hasMonth = !Number.isNaN(mRaw) && mRaw >= 1 && mRaw <= 12;
  const hasYear = !Number.isNaN(yRaw);

  if (hasMonth && hasYear) {
    const start = new Date(yRaw, mRaw - 1, 1);
    const end = new Date(yRaw, mRaw, 0, 23, 59, 59, 999);
    dateFilter = { $gte: start, $lte: end };
  } else if (hasMonth && !hasYear) {
    const yy = new Date().getFullYear();
    const start = new Date(yy, mRaw - 1, 1);
    const end = new Date(yy, mRaw, 0, 23, 59, 59, 999);
    dateFilter = { $gte: start, $lte: end };
  } else if (!hasMonth && hasYear) {
    const start = new Date(yRaw, 0, 1);
    const end = new Date(yRaw + 1, 0, 0, 23, 59, 59, 999);
    dateFilter = { $gte: start, $lte: end };
  }

  const sprints = await Sprint.find({ projectId: { $in: pids } })
    .select("_id")
    .lean();
  const sprintIds = sprints.map((s) => s._id);
  const userStories = await UserStory.find({ sprintId: { $in: sprintIds } })
    .select("_id title sprintId")
    .lean();
  const userStoryIds = userStories.map((u) => u._id);
  const tasks = await Task.find({ userStory: { $in: userStoryIds } })
    .select("_id title status statusHistory assignedTo userStory")
    .lean();
  const taskIds = tasks.map((t) => t._id);

  let meetings = [];
  if (includeMeetings) {
    let meetingQuery = { projectId: { $in: pids } };
    if (Object.keys(dateFilter).length) meetingQuery.date = dateFilter;
    meetings = await Meeting.find(meetingQuery)
      .select("date subject agenda meetingSummary taskId reportVersionId projectId")
      .lean();
  }

  let reportQuery = { projectId: { $in: pids } };
  if (Object.keys(dateFilter).length)
    reportQuery.submissionDate = dateFilter;
  const reports = await ReportVersion.find(reportQuery)
    .select("submissionDate title fileName versionNumber path projectId")
    .lean();

  const validations = await Validation.find({ taskId: { $in: taskIds } })
    .select(
      "status validationDate comment taskId academicSupervisorId companySupervisorId studentId"
    )
    .lean();

  const events = [];

  meetings.forEach((m) => {
    const d = m.date || m._id.getTimestamp?.() || new Date();
    events.push(
      makeEvent("meeting", d, {
        projectId: m.projectId,
        meetingId: m._id,
        subject: m.subject,
        agenda: m.agenda,
        meetingSummary: m.meetingSummary,
        taskId: m.taskId,
        reportVersionId: m.reportVersionId,
      })
    );
  });

  reports.forEach((r) => {
    const d = r.submissionDate || new Date();
    events.push(
      makeEvent("report", d, {
        projectId: r.projectId,
        reportId: r._id,
        title: r.title,
        fileName: r.fileName,
        versionNumber: r.versionNumber,
        path: r.path,
      })
    );
  });

  tasks.forEach((t) => {
    if (Array.isArray(t.statusHistory)) {
      t.statusHistory.forEach((h) => {
        const d = h.changedAt || new Date();
        if (Object.keys(dateFilter).length) {
          const dObj = new Date(d);
          if (dObj < dateFilter.$gte || dObj > dateFilter.$lte) return;
        }
        events.push(
          makeEvent("status_change", d, {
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

  validations.forEach((v) => {
    const d = v.validationDate || new Date();
    if (Object.keys(dateFilter).length) {
      const dObj = new Date(d);
      if (dObj < dateFilter.$gte || dObj > dateFilter.$lte) return;
    }
    events.push(
      makeEvent("validation", d, {
        validationId: v._id,
        taskId: v.taskId,
        supervisorId: v.academicSupervisorId || v.companySupervisorId,
        studentId: v.studentId,
        status: v.status,
        comment: v.comment,
      })
    );
  });

  events.sort((a, b) => new Date(a.date) - new Date(b.date));
  return events;
}

/**
 * Liste des projets selon le rôle :
 * - Étudiant : son projet uniquement
 * - Superviseur (académique ou entreprise) : tous les projets de ses étudiants
 */
export const getProjects = async (req, res, next) => {
  const userId = req.auth.userId;
  const role = req.auth.role;

  try {
    let projects = [];

    if (role === "student") {
      projects = await Project.find({ studentId: userId })
        .populate("studentId", "name email profilePhoto")
        .populate("academicSupervisorId", "name email")
        .populate("companySupervisorId", "name email")
        .lean();
    } else if (role === "academic_supervisor") {
      projects = await Project.find({ academicSupervisorId: userId })
        .populate("studentId", "name email profilePhoto")
        .populate("academicSupervisorId", "name email")
        .populate("companySupervisorId", "name email")
        .lean();
    } else if (role === "company_supervisor") {
      projects = await Project.find({ companySupervisorId: userId })
        .populate("studentId", "name email profilePhoto")
        .populate("academicSupervisorId", "name email")
        .populate("companySupervisorId", "name email")
        .lean();
    }

    res.status(200).json({ projects });
  } catch (e) {
    next(e);
  }
};

/**
 * Journal chronologique : 4 types d'événements (meeting, report, status_change, validation)
 * Filtré par période : mois+année, mois seul (année courante), ou année seule ; tri date croissante.
 * Étudiant : son projet | Superviseur : tous les projets de ses étudiants
 * GET /journal?month=&year=&projectId= (projectId optionnel)
 */
export const getJournal = async (req, res, next) => {
  const { month, year, projectId } = req.query;
  const userId = req.auth.userId;
  const role = req.auth.role;

  try {
    let projectIds = [];

    if (projectId) {
      if (role === "student") {
        const p = await Project.findOne({
          _id: projectId,
          studentId: userId,
        }).lean();
        if (!p) {
          return res.status(403).json({ message: "Accès refusé à ce projet" });
        }
        projectIds = [projectId];
      } else {
        const p = await Project.findOne({
          _id: projectId,
          $or: [
            { academicSupervisorId: userId },
            { companySupervisorId: userId },
          ],
        }).lean();
        if (!p) {
          return res.status(403).json({ message: "Accès refusé à ce projet" });
        }
        projectIds = [projectId];
      }
    } else {
      if (role === "student") {
        const projects = await Project.find({ studentId: userId })
          .select("_id")
          .lean();
        projectIds = projects.map((p) => p._id);
      } else {
        const projects = await Project.find({
          $or: [
            { academicSupervisorId: userId },
            { companySupervisorId: userId },
          ],
        })
          .select("_id")
          .lean();
        projectIds = projects.map((p) => p._id);
      }
    }

    if (projectIds.length === 0) {
      return res.status(200).json({ journal: [] });
    }

    const events = await buildJournalEvents(projectIds, month, year, {
      includeMeetings: role !== "company_supervisor",
    });
    res.status(200).json({ journal: events });
  } catch (e) {
    next(e);
  }
};

/**
 * Journal pour un projet spécifique (route /timeline/:projectId)
 */
export const getTimeline = async (req, res, next) => {
  const { projectId } = req.params;
  const { month, year } = req.query;
  const userId = req.auth.userId;
  const role = req.auth.role;

  try {
    if (role === "student") {
      const project = await Project.findOne({
        _id: projectId,
        studentId: userId,
      }).lean();
      if (!project) {
        return res.status(403).json({ message: "Accès refusé à ce projet" });
      }
    } else {
      const project = await Project.findOne({
        _id: projectId,
        $or: [
          { academicSupervisorId: userId },
          { companySupervisorId: userId },
        ],
      }).lean();
      if (!project) {
        return res.status(403).json({ message: "Accès refusé à ce projet" });
      }
    }

    const events = await buildJournalEvents([projectId], month, year, {
      includeMeetings: role !== "company_supervisor",
    });
    res.status(200).json({ journal: events });
  } catch (e) {
    next(e);
  }
};

/**
 * État d'avancement global d'un projet :
 * - Avancement Projet → Sprints → User Stories → Tâches
 * - Tâches bloquées (status Standby)
 * - Validations en attente (tâche Done sans validation ou dernière validation invalide)
 * - Dernières réunions (5 plus récentes, triées du plus récent au plus ancien)
 */
export const getOverview = async (req, res, next) => {
  const { projectId } = req.params;
  const userId = req.auth.userId;
  const role = req.auth.role;

  try {
    // Vérifier l'accès
    let project;
    if (role === "student") {
      project = await Project.findOne({
        _id: projectId,
        studentId: userId,
      })
        .populate("studentId", "name email profilePhoto")
        .lean();
      if (!project) {
        return res.status(403).json({ message: "Accès refusé à ce projet" });
      }
    } else {
      project = await Project.findOne({
        _id: projectId,
        $or: [
          { academicSupervisorId: userId },
          { companySupervisorId: userId },
        ],
      })
        .populate("studentId", "name email profilePhoto")
        .lean();
      if (!project) {
        return res.status(403).json({ message: "Accès refusé à ce projet" });
      }
    }

    const pid = new mongoose.Types.ObjectId(String(projectId));

    // 1) Sprints (ObjectId cast so projectId matches stored Sprint.projectId)
    const sprints = await Sprint.find({ projectId: pid })
      .select("_id name startDate endDate")
      .sort({ startDate: 1 })
      .lean();

    const sprintIds = sprints.map((s) => s._id);

    // 2) User Stories par sprint
    const userStories = await UserStory.find({ sprintId: { $in: sprintIds } })
      .select("_id title sprintId")
      .lean();

    // 3) Tâches par User Story
    const userStoryIds = userStories.map((u) => u._id);
    const tasks = await Task.find({ userStory: { $in: userStoryIds } })
      .select("_id title status userStory assignedTo")
      .lean();

    console.log("[getOverview] tasks before STANDBY filter", {
      projectId: String(pid),
      sprintCount: sprints.length,
      userStoryCount: userStories.length,
      taskCount: tasks.length,
      byStatus: tasks.reduce((acc, t) => {
        acc[t.status] = (acc[t.status] || 0) + 1;
        return acc;
      }, {}),
    });

    const taskIds = tasks.map((t) => t._id);

    // Avancement global projet
    const totalTasks = tasks.length;
    const doneTasks = tasks.filter((t) => t.status === "DONE").length;
    const projectProgress =
      totalTasks === 0 ? 0 : Math.round((doneTasks / totalTasks) * 1000) / 10;

    // Hiérarchie Projet → Sprints → User Stories → Tâches
    const hierarchy = sprints.map((sprint) => {
      const usForSprint = userStories.filter(
        (u) => u.sprintId?.toString() === sprint._id.toString()
      );
      const userStoriesWithTasks = usForSprint.map((us) => {
        const usTasks = tasks.filter(
          (t) => t.userStory?.toString() === us._id.toString()
        );
        const usTotal = usTasks.length;
        const usDone = usTasks.filter((t) => t.status === "DONE").length;
        const usProgress =
          usTotal === 0 ? 0 : Math.round((usDone / usTotal) * 1000) / 10;
        return {
          userStoryId: us._id,
          title: us.title,
          totalTasks: usTotal,
          doneTasks: usDone,
          progress: usProgress,
          tasks: usTasks.map((t) => ({
            taskId: t._id,
            title: t.title,
            status: t.status,
          })),
        };
      });
      const sprintTasks = userStoriesWithTasks.flatMap((us) => us.tasks);
      const sprintTotal = sprintTasks.length;
      const sprintDone = sprintTasks.filter((t) => t.status === "DONE").length;
      const sprintProgress =
        sprintTotal === 0
          ? 0
          : Math.round((sprintDone / sprintTotal) * 1000) / 10;

      return {
        sprintId: sprint._id,
        sprintName: sprint.name,
        totalTasks: sprintTotal,
        doneTasks: sprintDone,
        progress: sprintProgress,
        userStories: userStoriesWithTasks,
      };
    });

    // Tâches bloquées (status Standby) - remontée Projet → Sprints → US → Tâches
    const blockedTasks = tasks
      .filter((t) => t.status === "STANDBY")
      .map((t) => {
        const us = userStories.find(
          (u) => u._id.toString() === t.userStory?.toString()
        );
        const sprint = us
          ? sprints.find((s) => s._id.toString() === us.sprintId?.toString())
          : null;
        return {
          taskId: t._id,
          title: t.title,
          userStoryTitle: us?.title,
          sprintName: sprint?.name,
        };
      });

    // Validations en attente : tâche Done sans validation OU dernière validation invalide
    const validations = await Validation.find({ taskId: { $in: taskIds } })
      .select("taskId status validationDate")
      .sort({ validationDate: -1 })
      .lean();

    const lastValidationByTask = new Map();
    validations.forEach((v) => {
      const tid = v.taskId?.toString();
      if (tid && !lastValidationByTask.has(tid)) {
        lastValidationByTask.set(tid, v);
      }
    });

    const doneTaskIds = new Set(
      tasks.filter((t) => t.status === "DONE").map((t) => t._id.toString())
    );

    const pendingValidations = [];
    for (const [tid, lastVal] of lastValidationByTask) {
      if (!doneTaskIds.has(tid)) continue;
      if (lastVal.status === false) {
        const t = tasks.find((x) => x._id.toString() === tid);
        if (t) {
          pendingValidations.push({
            taskId: t._id,
            taskTitle: t.title,
            reason: "last_validation_invalid",
          });
        }
      }
    }
    for (const t of tasks) {
      if (t.status !== "DONE") continue;
      const tid = t._id.toString();
      if (!lastValidationByTask.has(tid)) {
        pendingValidations.push({
          taskId: t._id,
          taskTitle: t.title,
          reason: "no_validation",
        });
      }
    }

    // Dernières réunions — jamais exposées aux company_supervisor
    let lastMeetings = [];
    let nextMeeting = null;
    if (role !== "company_supervisor") {
      lastMeetings = await Meeting.find({ projectId: pid })
        .sort({ date: -1 })
        .limit(5)
        .select("_id date subject agenda meetingSummary")
        .lean();

      const nextMeetingDocs = await Meeting.find({
        projectId: pid,
        date: { $gte: new Date() },
      })
        .sort({ date: 1 })
        .limit(1)
        .select("_id date subject agenda")
        .lean();
      nextMeeting = nextMeetingDocs[0] ?? null;
    }

    const latestReports = await ReportVersion.find({ projectId: pid })
      .sort({ versionNumber: -1 })
      .limit(5)
      .select("_id title versionNumber submissionDate fileName isValidated validations")
      .populate({
        path: "validations",
        select: "status validationDate",
        options: { sort: { validationDate: -1 } },
      });

    const reportsWithStatus = latestReports.map((r) => {
      const rObj = r.toObject();
      let validationStatus = "pending";
      if (r.validations && r.validations.length > 0) {
        const last = r.validations[r.validations.length - 1];
        validationStatus =
          last.status === true
            ? "validated"
            : last.status === false
              ? "rejected"
              : "pending";
      }
      return { ...rObj, validationStatus };
    });

    res.status(200).json({
      project: {
        _id: project._id,
        title: project.title,
        description: project.description,
        studentId: project.studentId,
      },
      projectProgress,
      totalTasks,
      doneTasks,
      standbyCount: blockedTasks.length,
      hierarchy,
      blockedTasks,
      pendingValidations,
      lastMeetings,
      latestReports: reportsWithStatus,
      nextMeeting,
    });
  } catch (e) {
    next(e);
  }
};
