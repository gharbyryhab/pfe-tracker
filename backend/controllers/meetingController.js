import { Meeting } from "../models/Meeting.js";
import { Log } from "../models/Log.js";
import { Project } from "../models/Project.js";
import Task from "../models/Task.js";
import { UserStory } from "../models/UserStory.js";
import { ReportVersion } from "../models/ReportVersion.js";
import { NotFoundError, ValidationError, ForbiddenError } from "../middlewares/errorHandler.js";
import { Sprint } from "../models/Sprint.js";

export const createMeeting = async (req, res, next) => {
  try {
    const {
      date,
      subject,
      agenda,
      meetingSummary,
      sprintId,
      userStoryId,
      taskId,
      reportVersionId,
    } = req.body;

    // projectId vient du project lié au student 
    const existingProject = await Project.findOne({ studentId: req.auth.userId });
    if (!existingProject) {
      throw new NotFoundError("Student doesnt have a project");
    }
    const projectId = existingProject._id;

    // ─────────────────────────────────────────────
    // NOUVELLE VÉRIFICATION : sprintId ne peut pas être seul
    // ─────────────────────────────────────────────
    if (sprintId && !userStoryId && !taskId) {
      throw new ValidationError(
        "sprintId cannot be provided without userStoryId or taskId"
      );
    }

    // ─────────────────────────────────────────────
    // Cas : Meeting liée à une Task
    // → vérifier sprint → project, US → sprint, task → US
    // ─────────────────────────────────────────────
    if (taskId) {
      const sprint = await Sprint.findOne({ _id: sprintId, projectId });
      if (!sprint) {
        throw new NotFoundError("Sprint not found in this project");
      }

      const userStory = await UserStory.findOne({ _id: userStoryId, sprintId });
      if (!userStory) {
        throw new NotFoundError("UserStory not found in this sprint");
      }

      const task = await Task.findOne({ _id: taskId, userStory: userStoryId });
      if (!task) {
        throw new NotFoundError("Task not found in this user story");
      }
    }

    // ─────────────────────────────────────────────
    // Cas : Meeting liée à une UserStory uniquement
    // → vérifier sprint → project, US → sprint
    // ─────────────────────────────────────────────
    else if (userStoryId) {
      const sprint = await Sprint.findOne({ _id: sprintId, projectId });
      if (!sprint) {
        throw new NotFoundError("Sprint not found in this project");
      }

      const userStory = await UserStory.findOne({ _id: userStoryId, sprintId });
      if (!userStory) {
        throw new NotFoundError("UserStory not found in this sprint");
      }
    }

    // ─────────────────────────────────────────────
    // Cas : Meeting liée à une ReportVersion
    // → vérifier reportVersion → project
    // ─────────────────────────────────────────────
    else if (reportVersionId) {
      const reportVersion = await ReportVersion.findOne({
        _id: reportVersionId,
        projectId,
      });
      if (!reportVersion) {
        throw new NotFoundError("Version de rapport");
      }
    }

    // ─────────────────────────────────────────────
    // Cas : Meeting sans lien → pas de vérification
    // ─────────────────────────────────────────────

    const meeting = new Meeting({
      date,
      subject,
      agenda,
      meetingSummary: meetingSummary || "",
      projectId,
      sprintId: sprintId || null,
      userStoryId: userStoryId || null,
      taskId: taskId || null,
      reportVersionId: reportVersionId || null,
      createdBy: req.auth.userId,
      academicSupervisorId: existingProject.academicSupervisorId ,
    });
    await meeting.save();

    await Log.create({
      eventType: "MEETING",
      description: `Réunion planifiée: ${meeting.subject}`,
      projectId: meeting.projectId,
      userId: req.auth.userId,
    });

    res.status(201).json({
      model: meeting,
      message: "Réunion créée avec succès",
    });
  } catch (e) {
    next(e);
  }
};
// export const createMeeting = async (req, res, next) => {
//   try {
//     const { 
//       date, 
//       subject, 
//       agenda, 
//       meetingSummary, 
//       taskId, 
//       userStoryId, 
//       reportVersionId
//     } = req.body;
//     const projectId = req.auth.userId ; 

//     const existingProject = await Project.findOne({ studentId: req.auth.userId });
    
//     // Test if the student has a project
//     if (!existingProject) {
//           throw new NotFoundError("Student doesnt have a project");
//     }

//     // Vérifier l'existence des entités référencées si elles sont fournies
//     if (taskId && taskId.trim() !== '') {
//       const taskExists = await Task.findById(taskId);
//       if (!taskExists) {
//         throw new NotFoundError("Tâche");
//       }
      
//     // Vérifier que la tâche appartient au même projet
//     if (taskExists.projectId && taskExists.projectId.toString() !== projectId) {
//         throw new ValidationError("La tâche n'appartient pas au projet spécifié");
//       }
//     }

//     // Vérifier l'existence de user story si elle est fournie
//     if (userStoryId && userStoryId.trim() !== '') {
//       const userStoryExists = await UserStory.findById(userStoryId);
//       if (!userStoryExists) {
//         throw new NotFoundError("User Story");
//       }
      
//     // Vérifier que la user story appartient au même projet
//       if (userStoryExists.projectId && userStoryExists.projectId.toString() !== projectId) {
//         throw new ValidationError("La user story n'appartient pas au projet spécifié");
//       }
//     }

//     // Vérifier  l'existence du repportVersion si elle est fournie
//     if (reportVersionId && reportVersionId.trim() !== '') {
//       const reportVersionExists = await ReportVersion.findById(reportVersionId);
//       if (!reportVersionExists) {
//         throw new NotFoundError("Version de rapport");
//       }
      
//     // Vérifier que la version de rapport appartient au même projet
//     if (reportVersionExists.projectId && reportVersionExists.projectId.toString() !== projectId) {
//         throw new ValidationError("La version de rapport n'appartient pas au projet spécifié");
//       }
//     }

//     const meetingData = {
//       date,
//       subject,
//       agenda,
//       meetingSummary: meetingSummary || "",
//       taskId: taskId || null,
//       userStoryId: userStoryId || null,
//       reportVersionId: reportVersionId || null,
//       projectId,
//       createdBy: req.auth.userId
//     };

//     const meeting = new Meeting(meetingData);
//     await meeting.save();

//     await Log.create({
//       eventType: "MEETING",
//       description: `Réunion planifiée: ${meeting.subject}`,
//       projectId: meeting.projectId,
//       userId: req.auth.userId
//     });

//     res.status(201).json({
//       model: meeting,
//       message: "Réunion créée avec succès"
//     });
//   } catch (e) {
//     next(e);
//   }
// };

export const getMeetingById = async (req, res, next) => {
  try {
    if (req.auth.role === "company_supervisor") {
      throw new ForbiddenError(
        "Company supervisors are not authorized to access meetings"
      );
    }

    const meeting = await Meeting.findById(req.params.meetingId)
      .populate('taskId', 'title description status isValidated')
      .populate('userStoryId', 'title description')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('projectId', 'title')
      .populate('createdBy', 'name email')
      .populate('academicSupervisorId', 'name email')
      .populate('sprintId', 'name');

    console.log("auth:", req.auth);
    console.log("meeting supervisorId:", meeting.academicSupervisorId._id.toString());
    console.log("auth userId:", req.auth.userId);

    if (!meeting) {
      throw new NotFoundError("Réunion");
    }

    if (req.auth.role === "student" && 
        meeting.createdBy._id.toString() !== req.auth.userId.toString()) {
      throw new ForbiddenError("Vous n'êtes pas autorisé à accéder à cette réunion");
    }

    if (req.auth.role === "academic_supervisor" && 
    meeting.academicSupervisorId._id.toString() !== req.auth.userId.toString()) {
      throw new ForbiddenError("Vous n'êtes pas autorisé à accéder à cette réunion");
    }

    res.json({ model: meeting });
  } catch (e) {
    next(e);
  }
};

  // Pour l'academic supervisor

export const getMeetingsByProject = async (req, res, next) => {
  try {
    if (req.auth.role === "company_supervisor") {
      throw new ForbiddenError(
        "Company supervisors are not authorized to access meetings"
      );
    }

    const project = await Project.findOne({
      _id: req.params.projectId,
      academicSupervisorId: req.auth.userId,
    });
    if (!project) {
      console.log("Project not found or access denied for user:", req.auth.userId);
      throw new ForbiddenError("You are not authorized to access this project");
    }

    const meetings = await Meeting.find({ projectId: req.params.projectId })
      .populate('taskId', 'title status isValidated')
      .populate('userStoryId', 'title')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('createdBy', 'name')
      .populate('academicSupervisorId', 'name')
      .populate('sprintId', 'name')
      .sort({ date: -1 });

    res.json({ model: meetings });
  } catch (e) {
    next(e);
  }
};

// Pour le student
export const getMyMeetings = async (req, res, next) => {
  try {
    const existingProject = await Project.findOne({ studentId: req.auth.userId });
    if (!existingProject) {
      throw new NotFoundError("Student doesnt have a project");
    }

    const meetings = await Meeting.find({ projectId: existingProject._id })
      .populate('taskId', 'title status isValidated')
      .populate('userStoryId', 'title')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('createdBy', 'name email')
      .populate('academicSupervisorId', 'name email')
      .populate('sprintId', 'name')
      .sort({ date: -1 });

    res.json({ model: meetings });
  } catch (e) {
    next(e);
  }
};

export const updateMeeting = async (req, res, next) => {
  try {
    // ─────────────────────────────────────────────
    // 1. Vérifier que le meeting existe
    // ─────────────────────────────────────────────
    const meeting = await Meeting.findById(req.params.meetingId);
    if (!meeting) {
      throw new NotFoundError("Réunion");
    }

    // ─────────────────────────────────────────────
    // 2. Vérifier que c'est bien le créateur
    // ─────────────────────────────────────────────
    if (meeting.createdBy.toString() !== req.auth.userId.toString()) {
      throw new ForbiddenError("Seul le créateur peut modifier cette réunion");
    }

    const {
      date,
      subject,
      agenda,
      meetingSummary,
      sprintId,
      userStoryId,
      taskId,
      reportVersionId,
    } = req.body;

    // ─────────────────────────────────────────────
    // 3. Vérifier la date si fournie
    // ─────────────────────────────────────────────
    if (date !== undefined && new Date(date) < new Date()) {
      throw new ValidationError(
        "Impossible de planifier une réunion dans le passé"
      );
    }

    const projectId = meeting.projectId;

    // ─────────────────────────────────────────────
    // 4. Vérifier la hiérarchie selon ce qui est envoyé
    // ─────────────────────────────────────────────
    if (taskId) {
      const sprint = await Sprint.findOne({ _id: sprintId, projectId });
      if (!sprint) throw new NotFoundError("Sprint not found in this project");

      const userStory = await UserStory.findOne({ _id: userStoryId, sprintId });
      if (!userStory) throw new NotFoundError("UserStory not found in this sprint");

      const task = await Task.findOne({ _id: taskId, userStory: userStoryId });
      if (!task) throw new NotFoundError("Task not found in this user story");

    } else if (userStoryId) {
      const sprint = await Sprint.findOne({ _id: sprintId, projectId });
      if (!sprint) throw new NotFoundError("Sprint not found in this project");

      const userStory = await UserStory.findOne({ _id: userStoryId, sprintId });
      if (!userStory) throw new NotFoundError("UserStory not found in this sprint");

    } else if (reportVersionId) {
      const reportVersion = await ReportVersion.findOne({ _id: reportVersionId, projectId });
      if (!reportVersion) throw new NotFoundError("Version de rapport");
    }

    // ─────────────────────────────────────────────
    // 5. Construire updateData — écraser tout
    //    les champs non envoyés deviennent null
    // ─────────────────────────────────────────────
    const updateData = {
      ...(date !== undefined && { date }),
      ...(subject !== undefined && { subject }),
      ...(agenda !== undefined && { agenda }),
      ...(meetingSummary !== undefined && { meetingSummary }),
      sprintId: sprintId || null,
      userStoryId: userStoryId || null,
      taskId: taskId || null,
      reportVersionId: reportVersionId || null,
    };

    // ─────────────────────────────────────────────
    // 6. Sauvegarder
    // ─────────────────────────────────────────────
    const updatedMeeting = await Meeting.findByIdAndUpdate(
      req.params.meetingId,
      updateData,
      { new: true, runValidators: true }
    ).populate("taskId userStoryId reportVersionId");

    await Log.create({
      eventType: "UPDATE",
      description: `Réunion modifiée: ${updatedMeeting.subject}`,
      projectId: updatedMeeting.projectId,
      userId: req.auth.userId,
    });

    res.json({
      model: updatedMeeting,
      message: "Réunion modifiée avec succès",
    });
  } catch (e) {
    next(e);
  }
};
// export const updateMeeting = async (req, res, next) => {
//   try {
//     const meeting = await Meeting.findById(req.params.meetingId);
    
//     if (!meeting) {
//       throw new NotFoundError("Réunion");
//     }

//     if (meeting.createdBy.toString() !== req.auth.userId.toString()) {
//       throw new ForbiddenError("Seul le créateur peut modifier cette réunion");
//     }

//     const { 
//       date, 
//       subject, 
//       agenda, 
//       meetingSummary, 
//       taskId, 
//       userStoryId, 
//       reportVersionId
//     } = req.body;

//     if (date !== undefined && new Date(date) < new Date()) {
//       throw new ValidationError("Impossible de planifier une réunion dans le passé");
//     }

//     // Vérifier l'existence des entités référencées
//     if (taskId !== undefined && taskId !== null && taskId !== '') {
//       const taskExists = await Task.findById(taskId);
//       if (!taskExists) {
//         throw new NotFoundError("Tâche");
//       }
//     }

//     if (userStoryId !== undefined && userStoryId !== null && userStoryId !== '') {
//       const userStoryExists = await UserStory.findById(userStoryId);
//       if (!userStoryExists) {
//         throw new NotFoundError("User Story");
//       }
//     }

//     if (reportVersionId !== undefined && reportVersionId !== null && reportVersionId !== '') {
//       const reportVersionExists = await ReportVersion.findById(reportVersionId);
//       if (!reportVersionExists) {
//         throw new NotFoundError("Version de rapport");
//       }
//     }

//     const updateData = {};
//     if (date !== undefined) updateData.date = date;
//     if (subject !== undefined) updateData.subject = subject;
//     if (agenda !== undefined) updateData.agenda = agenda;
//     if (meetingSummary !== undefined) updateData.meetingSummary = meetingSummary;
//     // N'inclure les IDs que s'ils sont valides
//     if (taskId !== undefined) updateData.taskId = taskId || null;
//     if (userStoryId !== undefined) updateData.userStoryId = userStoryId || null;
//     if (reportVersionId !== undefined) updateData.reportVersionId = reportVersionId || null;

//     const updatedMeeting = await Meeting.findByIdAndUpdate(
//       req.params.meetingId,
//       updateData,
//       { new: true, runValidators: true }
//     ).populate('taskId userStoryId reportVersionId');

//     await Log.create({
//       eventType: "UPDATE",
//       description: `Réunion modifiée: ${updatedMeeting.subject}`,
//       projectId: updatedMeeting.projectId,
//       userId: req.auth.userId
//     });

//     res.json({
//       model: updatedMeeting,
//       message: "Réunion modifiée avec succès"
//     });
//   } catch (e) {
//     next(e);
//   }
// };

export const completeMeeting = async (req, res, next) => {
  try {
    const { meetingSummary } = req.body;
    const meeting = await Meeting.findById(req.params.meetingId);
    
    if (!meeting) {
      throw new NotFoundError("Réunion");
    }

    if (meeting.createdBy.toString() !== req.auth.userId.toString()) {
      throw new ForbiddenError("Seul le créateur peut compléter cette réunion");
    }

    const updatedMeeting = await Meeting.findByIdAndUpdate(
      req.params.meetingId,
      { meetingSummary },
      { new: true, runValidators: true }
    );

    await Log.create({
      eventType: "MEETING",
      description: `Compte-rendu de réunion complété: ${updatedMeeting.subject}`,
      projectId: updatedMeeting.projectId,
      userId: req.auth.userId
    });

    res.json({
      model: updatedMeeting,
      message: "Compte-rendu de réunion complété avec succès"
    });
  } catch (e) {
    next(e);
  }
};

export const deleteMeeting = async (req, res, next) => {
  try {
    const meeting = await Meeting.findById(req.params.meetingId);
    
    if (!meeting) {
      throw new NotFoundError("Réunion");
    }

    if (meeting.createdBy.toString() !== req.auth.userId.toString()) {
      throw new ForbiddenError("Seul le créateur peut supprimer cette réunion");
    }

    await Meeting.findByIdAndDelete(req.params.meetingId);

    await Log.create({
      eventType: "UPDATE",
      description: `Réunion supprimée: ${meeting.subject}`,
      projectId: meeting.projectId,
      userId: req.auth.userId
    });

    res.json({ message: "Réunion supprimée avec succès" });
  } catch (e) {
    next(e);
  }
};


// Added By Ghaya - Get sprints of student without projetID
export const getMySprints = async (req, res, next) => {
  try {
    const existingProject = await Project.findOne({ studentId: req.auth.userId });
    if (!existingProject) {
      throw new NotFoundError("Student doesnt have a project");
    }
    
    // Récupérer tous les sprints du projet (seulement id et name)
    const sprints = await Sprint.find({ projectId: existingProject._id })
      .select("_id name")
      .lean();
    
    if (!sprints.length) {
      return res.json({ 
        projectId: existingProject._id,
        projectTitle: existingProject.title,
        sprints: [] 
      });
    }
    
    // Récupérer tous les user stories des sprints (seulement id et title)
    const sprintIds = sprints.map(s => s._id);
    const allUserStories = await UserStory.find({ sprintId: { $in: sprintIds } })
      .select("_id title sprintId")
      .lean();
    
    // Récupérer tous les tasks des user stories (seulement id et title)
    const userStoryIds = allUserStories.map(us => us._id);
    const allTasks = await Task.find({ userStory: { $in: userStoryIds } })
      .select("_id title userStory")
      .lean();
    
    // Grouper les user stories par sprint
    const userStoriesBySprint = {};
    allUserStories.forEach(us => {
      const sprintId = us.sprintId.toString();
      if (!userStoriesBySprint[sprintId]) {
        userStoriesBySprint[sprintId] = [];
      }
      userStoriesBySprint[sprintId].push(us);
    });
    
    // Grouper les tasks par user story
    const tasksByUserStory = {};
    allTasks.forEach(task => {
      const userStoryId = task.userStory.toString();
      if (!tasksByUserStory[userStoryId]) {
        tasksByUserStory[userStoryId] = [];
      }
      tasksByUserStory[userStoryId].push({ _id: task._id, title: task.title });
    });
    
    // Construire la réponse
    const sprintsWithDetails = sprints.map(sprint => {
      const userStories = (userStoriesBySprint[sprint._id.toString()] || []).map(us => ({
        _id: us._id,
        title: us.title,
        tasks: tasksByUserStory[us._id.toString()] || []
      }));
      
      return {
        _id: sprint._id,
        name: sprint.name,
        userStories
      };
    });
    
    res.json({ 
      projectId: existingProject._id,
      projectTitle: existingProject.title,
      sprints: sprintsWithDetails 
    });
  } catch (e) {
    next(e);
  }
};


// Added By Ghaya - Get report versions of student without projetID
export const getMyReportVersions = async (req, res, next) => {
  try {
    // Récupérer le projet de l'étudiant connecté
    const existingProject = await Project.findOne({ studentId: req.auth.userId });
    if (!existingProject) {
      throw new NotFoundError("Student doesn't have a project");
    }

    // Récupérer tous les rapports du projet
    const reportVersions = await ReportVersion.find({ projectId: existingProject._id })
      .populate("projectId", "title description")
      .sort({ versionNumber: -1 });

    res.status(200).json({
      status: "success",
      data: {
        projectId: existingProject._id,
        projectTitle: existingProject.title,
        reports: reportVersions,
        count: reportVersions.length
      }
    });
  } catch (error) {
    next(error);
  }
};