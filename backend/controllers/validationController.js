import { Validation } from "../models/Validation.js";
import Task from "../models/Task.js";
import { ReportVersion } from "../models/ReportVersion.js";
import { UserStory } from "../models/UserStory.js";
import { Meeting } from "../models/Meeting.js";
import { Log } from "../models/Log.js";
import {NotFoundError, ValidationError,} from "../middlewares/errorHandler.js";

export const validateEntity = async (req, res, next) => {
  try {
    const { 
      isValid, 
      comment, 
      taskId, 
      reportVersionId, 
      userStoryId,
      studentId, 
      meetingId 
    } = req.body;

    const academicSupervisorId = req.auth.userId;

    let meeting = null;

    // ================= MEETING =================
    if (meetingId) {
      meeting = await Meeting.findById(meetingId);
      if (!meeting) throw new NotFoundError("Meeting");
    }

        // Meeting-only validation (no task/report/user story) 
    if (meetingId && !taskId && !reportVersionId && !userStoryId) {
       meeting.isContentValidated = isValid;
      meeting.academicSupervisorId = academicSupervisorId;
      meeting.validationDate = new Date();
      await meeting.save();

      await Log.create({
        eventType: "VALIDATION",
        description: `meeting ${isValid ? "validated" : "invalidated"}`,
        projectId: meeting.projectId || null,
        userId: academicSupervisorId
      });

      return res.json({
        model: {
          meeting: { isContentValidated: meeting.isContentValidated },
          context: "meeting_only"
        },
        message: `Meeting ${isValid ? "validated" : "invalidated"} successfully`
      });
    }

    let validatedEntity = null;
    let validationRecord = null;

    // Ensure only one entity is provided
    const providedIds = [taskId, reportVersionId, userStoryId].filter(Boolean);
    if (providedIds.length > 1) {
      throw new ValidationError(
        "You must provide exactly one entity to validate (task, report version, or user story)"
      );
    }

    // ================= TASK =================
    if (taskId) {
      const task = await Task.findById(taskId);
      if (!task) throw new NotFoundError("Task");

      if (isValid && task.status !== "DONE") {
        throw new ValidationError(
          "Cannot validate a task that is not in DONE status"
        );
      }

      const oldStatus = task.status;
      let newStatus = oldStatus;

      if (!isValid && oldStatus === "DONE") {
        newStatus = "IN_PROGRESS";
      }

      task.isValidated = isValid;
      task.status = newStatus;
      task.validationDate = new Date();

      task.statusHistory.push({
        fromStatus: oldStatus,
        toStatus: newStatus,
        changedBy: academicSupervisorId,
        reason: isValid
          ? "Validated by academic supervisor"
          : "Invalidated by academic supervisor"
      });

      await task.save();

      validatedEntity = task;

      validationRecord = new Validation({
        status: isValid,
        comment,
        taskId,
        academicSupervisorId,
        studentId,
        meetingId: meetingId || null
      });
    }

    // ================= REPORT VERSION =================
    else if (reportVersionId) {
      const reportVersion = await ReportVersion.findById(reportVersionId);
      if (!reportVersion) throw new NotFoundError("Report Version");

      reportVersion.isValidated = isValid;
      await reportVersion.save();

      validatedEntity = reportVersion;

      validationRecord = new Validation({
        status: isValid,
        comment,
        reportVersionId,
        academicSupervisorId,
        studentId,
        meetingId: meetingId || null
      });
    }

    // ================= USER STORY =================
    else if (userStoryId) {
      const userStory = await UserStory.findById(userStoryId);
      if (!userStory) throw new NotFoundError("UserStory");

      const tasks = await Task.find({ userStory: userStoryId });

      if (tasks.length === 0) {
        throw new ValidationError("User Story empty: No tasks are attached to this user story");
      }

      // RULE: all tasks must be DONE before validation
      if (isValid) {
        const notDoneTasks = tasks.filter(t => t.status !== "DONE");

        if (notDoneTasks.length > 0) {
          throw new ValidationError(
            "Cannot validate a user story unless all its tasks are in DONE status"
          );
        }
      }

      // Update all tasks
      for (let task of tasks) {
        const oldStatus = task.status;
        let newStatus = oldStatus;

        if (!isValid && oldStatus === "DONE") {
          newStatus = "IN_PROGRESS";
        }
        
        task.isValidated = isValid;
        task.status = newStatus;
        task.validationDate = new Date();

        task.statusHistory.push({
          fromStatus: oldStatus,
          toStatus: newStatus,
          changedBy: academicSupervisorId,
          reason: isValid
            ? "Validated via User Story"
            : "Invalidated via User Story"
        });

        await task.save();
      }

      // Update user story itself
      userStory.isValidated = isValid;
      await userStory.save();

      validatedEntity = userStory;

      validationRecord = new Validation({
        status: isValid,
        comment,
        userStoryId,
        academicSupervisorId,
        studentId,
        meetingId: meetingId || null
      });
    }

    // ================= SAVE VALIDATION =================
    await validationRecord.save();

     if (taskId) {
      await Task.findByIdAndUpdate(taskId, {
        $push: { validations: validationRecord._id }
      });
    }

    if (reportVersionId) {
      await ReportVersion.findByIdAndUpdate(reportVersionId, {
        $push: { validations: validationRecord._id }
      });
    }

    if (userStoryId) {
      await UserStory.findByIdAndUpdate(userStoryId, {
        $push: { validations: validationRecord._id }
      });
    }

    if (meeting) {
      meeting.isContentValidated = isValid;
      meeting.academicSupervisorId = academicSupervisorId;
      meeting.validationDate = new Date();
      await meeting.save();
    }

    // ================= LOG =================
    const entityType = taskId
      ? "task"
      : reportVersionId
      ? "report version"
      : "user story";

    const validationAction = isValid ? "validated" : "invalidated";
    const context = meetingId ? "during meeting" : "outside meeting";

     let projectId = null;

    if (validatedEntity?.projectId) {
      projectId = validatedEntity.projectId;
    } else if (meeting?.projectId) {
      projectId = meeting.projectId;
    }

    await Log.create({
      eventType: "VALIDATION",
      description: `${entityType} ${validationAction} ${context}`,
      projectId: projectId,
      userId: req.auth.userId
    });

    // ================= RESPONSE =================
    res.json({
      model: {
        validation: validationRecord,
        entity: validatedEntity,
        meeting: meeting ? { isContentValidated: meeting.isContentValidated } : null,
        context: meetingId ? "with_meeting" : "without_meeting"
      },
      message: `${entityType} ${validationAction} successfully ${context}`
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
      throw new ValidationError("The task ID is required");
    }

    // Find and validate the task
    const task = await Task.findById(taskId);
        if (!task) throw new NotFoundError("Task");
    

     // RULE 1
     if (isValid && task.status !== "DONE") {
      throw new ValidationError(
        "Cannot validate a task that is not in DONE status"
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
        ? "Validated by the company supervisor" 
        : "Invalidated by the company supervisor"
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
      description: `Task "${task.title}" ${isValid ? 'validated' : 'invalidated'} by the company supervisor`,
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
      message: `Task ${isValid ? 'validated' : 'invalidated'} by the company supervisor with success`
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
      .populate('userStoryId', 'title description isValidated')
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
      .populate('userStoryId', 'title description isValidated')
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