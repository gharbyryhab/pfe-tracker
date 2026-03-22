import { Validation } from "../models/Validation.js";
import Task from "../models/Task.js";
import { ReportVersion } from "../models/ReportVersion.js";
import { Meeting } from "../models/Meeting.js";
import { Log } from "../models/Log.js";
import {NotFoundError, ValidationError,} from "../middlewares/errorHandler.js";

export const validateEntity = async (req, res, next) => {
  try {
    const { isValid, comment, taskId, reportVersionId, studentId, meetingId } = req.body;
    const academicSupervisorId = req.auth.userId;

    let meeting = null;
    
    if (meetingId) {
      meeting = await Meeting.findById(meetingId);
      if (!meeting) throw new NotFoundError("Meeting");


      meeting.isContentValidated = isValid;
      meeting.academicSupervisorId =academicSupervisorId;
      meeting.validationDate = new Date();
      await meeting.save();
    }

    let validatedEntity = null;
    let validationRecord = null;

    if (taskId) {
      const task = await Task.findById(taskId);
      if (!task) throw new NotFoundError("Task");


      // RULE 1: cannot validate if not DONE
      if (isValid && task.status !== "DONE") {
        throw new ValidationError(
          "Impossible de valider une tâche qui n'est pas en statut DONE"
        );
      }

      const oldStatus = task.status;
      let newStatus = oldStatus;

      // RULE 2: if invalid → IN_PROGRESS
      if (!isValid && oldStatus === "DONE") {
      newStatus = "IN_PROGRESS";
      }

      // Update task
      task.isValidated = isValid;
      task.status = newStatus;
      task.validationDate = new Date();

      // Add status history entry
    task.statusHistory.push({
        fromStatus: oldStatus,
        toStatus: newStatus,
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
        if (!reportVersion) throw new NotFoundError("Report Version");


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
      throw new ValidationError("Une tâche ou un rapport doit être fourni");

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

  } catch (e) {
    next(e);
  }
};

export const validateTaskByCompany = async (req, res, next) => {
  try {
    const { isValid, comment, taskId, studentId } = req.body;
    const companySupervisorId = req.auth.userId;

    // Validate required fields
    if (!taskId) {
      throw new ValidationError("L'ID de la tâche est requis");
    }

    // Find and validate the task
    const task = await Task.findById(taskId);
        if (!task) throw new NotFoundError("Task");
    

     // RULE 1
     if (isValid && task.status !== "DONE") {
      throw new ValidationError(
        "Impossible de valider une tâche qui n'est pas en statut DONE"
      );
    }

    const oldStatus = task.status;
    let newStatus = oldStatus;

    //  RULE 2
    if (!isValid && oldStatus === "DONE") {
      newStatus = "IN_PROGRESS";
      }

    // Update task
    task.isValidated = isValid;
    task.status = newStatus;
    task.companySupervisorId = companySupervisorId;
    task.validationDate = new Date();
    
    // Add status history entry
    task.statusHistory.push({
      fromStatus: oldStatus,
      toStatus: newStatus,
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

  } catch (e) {
    next(e);
  }
};

export const getValidationsByStudent = async (req, res, next) => {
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
  } catch (e) {
    next(e);
  }
};

export const getValidationById = async (req, res, next) => {
  try {
    const validation = await Validation.findById(req.params.validationId)
      .populate('taskId', 'title description status isValidated')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('academicSupervisorId', 'name email')
      .populate('companySupervisorId', 'name email')
      .populate('meetingId', 'subject date agenda isContentValidated')
      .populate('studentId', 'name email');

    if (!validation) throw new NotFoundError("Validation");

    res.json({ model: validation });
  } catch (e) {
    next(e);
  }
};