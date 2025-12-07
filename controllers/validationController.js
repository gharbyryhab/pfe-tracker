import { Validation } from "../models/Validation.js";
import Task from "../models/Task.js";
import { ReportVersion } from "../models/ReportVersion.js";
import { Meeting } from "../models/Meeting.js";
import { Log } from "../models/Log.js";

export const validateEntity = async (req, res) => {
  try {
    const { isValid, comment, taskId, reportVersionId, studentId, meetingId } = req.body;
    const academicSupervisorId = req.auth.userId;

    let meeting = null;
    
    if (meetingId) {
      meeting = await Meeting.findById(meetingId);
      if (!meeting) {
        return res.status(404).json({ message: "Réunion non trouvée" });
      }

      meeting.isContentValidated = isValid;
      meeting.academicSupervisorId =academicSupervisorId;
      meeting.validationDate = new Date();
      await meeting.save();
    }

    let validatedEntity = null;
    let validationRecord = null;

    if (taskId) {
      const task = await Task.findById(taskId);
      if (!task) {
        return res.status(404).json({ message: "Tâche non trouvée" });
      }

      task.isValidated = isValid;

      // Add status history entry
    task.statusHistory.push({
      fromStatus: task.status,
      toStatus: task.status, // Status remains same, only validation changes
      changedBy: academicSupervisorId,
      reason: isValid 
        ? "Validé par le superviseur academique" 
        : "Invalidé par le superviseur academique"
    });
    
    await task.save();

      validatedEntity = task;

      validationRecord = new Validation({
        status: isValid,
        comment,
        taskId,
        academicSupervisorId: academicSupervisorId,
        studentId,
        meetingId: meetingId || null
      });

    } else if (reportVersionId) {
      const reportVersion = await ReportVersion.findById(reportVersionId);
      if (!reportVersion) {
        return res.status(404).json({ message: "Version de rapport non trouvée" });
      }

      reportVersion.isValidated = isValid;
      await reportVersion.save();

      validatedEntity = reportVersion;

      validationRecord = new Validation({
        status: isValid,
        comment,
        reportVersionId,
        academicSupervisorId: academicSupervisorId,
        studentId,
        meetingId: meetingId || null
      });
    } else {
      return res.status(400).json({ 
        message: "Une tâche ou un rapport doit être fourni" 
      });
    }

    await validationRecord.save();

    const entityType = taskId ? "tâche" : "rapport";
    const validationAction = isValid ? "validée" : "invalidée";
    const context = meetingId ? "pendant la réunion" : "hors réunion";
    
    await Log.create({
      eventType: "VALIDATION",
      description: `${entityType} ${validationAction} ${context}`,
      projectId: validatedEntity.projectId,
      userId: req.auth.userId
    });

    res.json({
      model: {
        validation: validationRecord,
        entity: validatedEntity,
        meeting: meeting ? { isContentValidated: meeting.isContentValidated } : null,
        context: meetingId ? "with_meeting" : "without_meeting"
      },
      message: `${entityType} ${validationAction} avec succès ${context}`
    });

  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la validation", 
      error: error.message 
    });
  }
};

export const validateTaskByCompany = async (req, res) => {
  try {
    const { isValid, comment, taskId, studentId } = req.body;
    const companySupervisorId = req.auth.userId;

    // Validate required fields
    if (!taskId) {
      return res.status(400).json({ 
        message: "L'ID de la tâche est requis" 
      });
    }

    // Find and validate the task
    const task = await Task.findById(taskId);
    if (!task) {
      return res.status(404).json({ message: "Tâche non trouvée" });
    }

    // Update task with company supervisor validation
    task.isValidated = isValid;
    task.companySupervisorId = companySupervisorId;
    task.validationDate = new Date();
    
    // Add status history entry
    task.statusHistory.push({
      fromStatus: task.status,
      toStatus: task.status, // Status remains same, only validation changes
      changedBy: companySupervisorId,
      reason: isValid 
        ? "Validé par le superviseur d'entreprise" 
        : "Invalidé par le superviseur d'entreprise"
    });
    
    await task.save();

    // Create validation record
    const validationRecord = new Validation({
      status: isValid,
      comment,
      taskId,
      companySupervisorId,
      studentId: studentId 
    });

    await validationRecord.save();

    // Add validation to task's validations array
    await Task.findByIdAndUpdate(taskId, {
      $push: { validations: validationRecord._id }
    });

    // Log the validation
    await Log.create({
      eventType: "VALIDATION",
      description: `Tâche "${task.title}" ${isValid ? 'validée' : 'invalidée'} par le superviseur d'entreprise`,
      projectId: task.projectId || null,
      userId: companySupervisorId
    });

    res.json({
      model: {
        validation: validationRecord,
        task: {
          _id: task._id,
          title: task.title,
          isValidated: task.isValidated,
          companySupervisorId: task.companySupervisorId,
          validationDate: task.validationDate
        }
      },
      message: `Tâche ${isValid ? 'validée' : 'invalidée'} par le superviseur d'entreprise avec succès`
    });

  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la validation par le superviseur d'entreprise", 
      error: error.message 
    });
  }
};

export const getValidationsByStudent = async (req, res) => {
  try {
    const validations = await Validation.find({ studentId: req.params.studentId })
      .populate('taskId', 'title description status isValidated')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('academicSupervisorId', 'name email')
      .populate('companySupervisorId', 'name email')
      .populate('meetingId', 'subject date isContentValidated')
      .populate('studentId', 'name email')
      .sort({ validationDate: -1 });

    res.json({ model: validations });
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la récupération des validations", 
      error: error.message 
    });
  }
};

export const getValidationById = async (req, res) => {
  try {
    const validation = await Validation.findById(req.params.validationId)
      .populate('taskId', 'title description status isValidated')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('academicSupervisorId', 'name email')
      .populate('companySupervisorId', 'name email')
      .populate('meetingId', 'subject date agenda isContentValidated')
      .populate('studentId', 'name email');

    if (!validation) {
      return res.status(404).json({ message: "Validation non trouvée" });
    }

    res.json({ model: validation });
  } catch (error) {
    res.status(500).json({ 
      message: "Erreur lors de la récupération de la validation", 
      error: error.message 
    });
  }
};