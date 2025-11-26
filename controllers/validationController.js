import { Validation } from "../models/Validation.js";
import Task from "../models/Task.js";
import { ReportVersion } from "../models/ReportVersion.js";
import { Meeting } from "../models/Meeting.js";
import { Log } from "../models/Log.js";

export const validateEntity = async (req, res) => {
  try {
    const { isValid, comment, taskId, reportVersionId, studentId, meetingId } = req.body;

    let meeting = null;
    
    if (meetingId) {
      meeting = await Meeting.findById(meetingId);
      if (!meeting) {
        return res.status(404).json({ message: "Réunion non trouvée" });
      }

      meeting.isContentValidated = isValid;
      meeting.academicSupervisorId = req.auth.userId;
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
      await task.save();

      validatedEntity = task;

      validationRecord = new Validation({
        status: isValid,
        comment,
        taskId,
        academicSupervisorId: req.auth.userId,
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
        academicSupervisorId: req.auth.userId,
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

export const getValidationsByStudent = async (req, res) => {
  try {
    const validations = await Validation.find({ studentId: req.params.studentId })
      .populate('taskId', 'title description status isValidated')
      .populate('reportVersionId', 'title versionNumber isValidated')
      .populate('academicSupervisorId', 'name email')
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

export const getValidationsByProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const taskValidations = await Validation.find()
      .populate({
        path: 'taskId',
        match: { projectId: projectId },
        select: 'title description status isValidated projectId'
      })
      .populate('academicSupervisorId', 'name email')
      .populate('meetingId', 'subject date isContentValidated')
      .populate('studentId', 'name email');

    const reportValidations = await Validation.find()
      .populate({
        path: 'reportVersionId',
        match: { projectId: projectId },
        select: 'title versionNumber isValidated projectId'
      })
      .populate('academicSupervisorId', 'name email')
      .populate('meetingId', 'subject date isContentValidated')
      .populate('studentId', 'name email');

    const filteredTaskValidations = taskValidations.filter(v => v.taskId !== null);
    const filteredReportValidations = reportValidations.filter(v => v.reportVersionId !== null);

    const allValidations = [...filteredTaskValidations, ...filteredReportValidations]
      .sort((a, b) => new Date(b.validationDate) - new Date(a.validationDate));

    res.json({ model: allValidations });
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