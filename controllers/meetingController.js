import { Meeting } from "../models/Meeting.js";
import { Log } from "../models/Log.js";
import { Project } from "../models/Project.js";
import Task from "../models/Task.js";
import { UserStory } from "../models/UserStory.js";
import { ReportVersion } from "../models/ReportVersion.js";

export const createMeeting = async (req, res) => {
  try {
    const { 
      date, 
      subject, 
      agenda, 
      meetingSummary, 
      taskId, 
      userStoryId, 
      reportVersionId, 
      projectId
    } = req.body;

    // Vérifier l'existence du projet
    const projectExists = await Project.findById(projectId);
    if (!projectExists) {
      return res.status(404).json({ message: "Projet non trouvé" });
    }

    // Vérifier l'existence des entités référencées si elles sont fournies
    if (taskId && taskId.trim() !== '') {
      const taskExists = await Task.findById(taskId);
      if (!taskExists) {
        return res.status(404).json({ message: "Tâche non trouvée" });
      }
      
      // Vérifier que la tâche appartient au même projet
      if (taskExists.projectId && taskExists.projectId.toString() !== projectId) {
        return res.status(400).json({ message: "La tâche n'appartient pas au projet spécifié" });
      }
    }

    if (userStoryId && userStoryId.trim() !== '') {
      const userStoryExists = await UserStory.findById(userStoryId);
      if (!userStoryExists) {
        return res.status(404).json({ message: "User Story non trouvée" });
      }
      
      // Vérifier que la user story appartient au même projet
      if (userStoryExists.projectId && userStoryExists.projectId.toString() !== projectId) {
        return res.status(400).json({ message: "La user story n'appartient pas au projet spécifié" });
      }
    }

    if (reportVersionId && reportVersionId.trim() !== '') {
      const reportVersionExists = await ReportVersion.findById(reportVersionId);
      if (!reportVersionExists) {
        return res.status(404).json({ message: "Version de rapport non trouvée" });
      }
      
      // Vérifier que la version de rapport appartient au même projet
      if (reportVersionExists.projectId && reportVersionExists.projectId.toString() !== projectId) {
        return res.status(400).json({ message: "La version de rapport n'appartient pas au projet spécifié" });
      }
    }

    const meetingData = {
      date,
      subject,
      agenda,
      meetingSummary: meetingSummary || "",
      taskId: taskId || null,
      userStoryId: userStoryId || null,
      reportVersionId: reportVersionId || null,
      projectId,
      createdBy: req.auth.userId
    };

    const meeting = new Meeting(meetingData);
    await meeting.save();

    await Log.create({
      eventType: "MEETING",
      description: `Réunion planifiée: ${meeting.subject}`,
      projectId: meeting.projectId,
      userId: req.auth.userId
    });

    res.status(201).json({
      model: meeting,
      message: "Réunion créée avec succès"
    });
  } catch (error) {
    console.error("Erreur création réunion:", error);
    res.status(500).json({ 
      message: "Erreur lors de la création de la réunion", 
      error: error.message 
    });
  }
};

export const getMeetingById = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.meetingId)
      .populate('taskId', 'title description status isValidated')
      .populate('userStoryId', 'title description')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('projectId', 'title')
      .populate('createdBy', 'name email')
      .populate('academicSupervisorId', 'name email');

    if (!meeting) {
      return res.status(404).json({ message: "Réunion non trouvée" });
    }

    res.json({ model: meeting });
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la récupération de la réunion", 
      error: error.message 
    });
  }
};

export const getMeetingsByProject = async (req, res) => {
  try {
    const meetings = await Meeting.find({ projectId: req.params.projectId })
      .populate('taskId', 'title status isValidated')
      .populate('userStoryId', 'title')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('createdBy', 'name')
      .populate('academicSupervisorId', 'name')
      .sort({ date: -1 });

    res.json({ model: meetings });
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la récupération des réunions", 
      error: error.message 
    });
  }
};

export const updateMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.meetingId);
    
    if (!meeting) {
      return res.status(404).json({ message: "Réunion non trouvée" });
    }

    if (meeting.createdBy.toString() !== req.auth.userId.toString()) {
      return res.status(403).json({ message: "Seul le créateur peut modifier cette réunion" });
    }

    const { 
      date, 
      subject, 
      agenda, 
      meetingSummary, 
      taskId, 
      userStoryId, 
      reportVersionId
    } = req.body;

    // Vérifier l'existence des entités référencées
    if (taskId !== undefined && taskId !== null && taskId !== '') {
      const taskExists = await Task.findById(taskId);
      if (!taskExists) {
        return res.status(404).json({ message: "Tâche non trouvée" });
      }
    }

    if (userStoryId !== undefined && userStoryId !== null && userStoryId !== '') {
      const userStoryExists = await UserStory.findById(userStoryId);
      if (!userStoryExists) {
        return res.status(404).json({ message: "User Story non trouvée" });
      }
    }

    if (reportVersionId !== undefined && reportVersionId !== null && reportVersionId !== '') {
      const reportVersionExists = await ReportVersion.findById(reportVersionId);
      if (!reportVersionExists) {
        return res.status(404).json({ message: "Version de rapport non trouvée" });
      }
    }

    const updateData = {};
    if (date !== undefined) updateData.date = date;
    if (subject !== undefined) updateData.subject = subject;
    if (agenda !== undefined) updateData.agenda = agenda;
    if (meetingSummary !== undefined) updateData.meetingSummary = meetingSummary;
    // N'inclure les IDs que s'ils sont valides
    if (taskId !== undefined) updateData.taskId = taskId || null;
    if (userStoryId !== undefined) updateData.userStoryId = userStoryId || null;
    if (reportVersionId !== undefined) updateData.reportVersionId = reportVersionId || null;

    const updatedMeeting = await Meeting.findByIdAndUpdate(
      req.params.meetingId,
      updateData,
      { new: true, runValidators: true }
    ).populate('taskId userStoryId reportVersionId');

    await Log.create({
      eventType: "UPDATE",
      description: `Réunion modifiée: ${updatedMeeting.subject}`,
      projectId: updatedMeeting.projectId,
      userId: req.auth.userId
    });

    res.json({
      model: updatedMeeting,
      message: "Réunion modifiée avec succès"
    });
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la modification de la réunion", 
      error: error.message 
    });
  }
};

export const completeMeeting = async (req, res) => {
  try {
    const { meetingSummary } = req.body;
    const meeting = await Meeting.findById(req.params.meetingId);
    
    if (!meeting) {
      return res.status(404).json({ message: "Réunion non trouvée" });
    }

    if (meeting.createdBy.toString() !== req.auth.userId.toString()) {
      return res.status(403).json({ message: "Seul le créateur peut compléter cette réunion" });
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
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la complétion de la réunion", 
      error: error.message 
    });
  }
};

export const deleteMeeting = async (req, res) => {
  try {
    const meeting = await Meeting.findById(req.params.meetingId);
    
    if (!meeting) {
      return res.status(404).json({ message: "Réunion non trouvée" });
    }

    if (meeting.createdBy.toString() !== req.auth.userId.toString()) {
      return res.status(403).json({ message: "Seul le créateur peut supprimer cette réunion" });
    }

    await Meeting.findByIdAndDelete(req.params.meetingId);

    await Log.create({
      eventType: "UPDATE",
      description: `Réunion supprimée: ${meeting.subject}`,
      projectId: meeting.projectId,
      userId: req.auth.userId
    });

    res.json({ message: "Réunion supprimée avec succès" });
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la suppression de la réunion", 
      error: error.message 
    });
  }
};