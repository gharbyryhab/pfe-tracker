import mongoose from "mongoose";

const statusHistorySchema = new mongoose.Schema(
  {
    date: { type: Date, default: Date.now },

    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"],
    },

    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },

    userStoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserStory",
    },

    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
);

export const StatusHistory = mongoose.model(
  "StatusHistory",
  statusHistorySchema
);
