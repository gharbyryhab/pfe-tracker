import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema(
  {
    date: {
      type: Date,
      required: true,
    },

    subject: {
      type: String,
      required: true,
    },

    //ordre du jour
    agenda: {
      type: String,
    },

    meetingSummary: {
      type: String,
    },

    isContentValidated: {
      type: Boolean,
      default: false,
    },

    academicSupervisorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    validationDate: {
      type: Date,
    },

    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },

    userStoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserStory",
    },

    reportVersionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "ReportVersion",
    },

    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
    sprintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sprint",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
  },
  {
    timestamps: true,
  }
);

export const Meeting = mongoose.model("Meeting", meetingSchema);
