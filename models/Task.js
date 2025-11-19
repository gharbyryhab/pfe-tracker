import mongoose from "mongoose";

const taskSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },

    description: { type: String },

    startDate: { type: Date },

    endDate: { type: Date },

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
    },

    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"],
      default: "TODO",
    },

    assignedTo: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },

    userStoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "UserStory",
    },
  },
);

export const Task = mongoose.model("Task", taskSchema);
