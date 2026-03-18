import mongoose from "mongoose";
import statusHistorySchema, { TASK_STATUS } from "./StatusHistory.js";

const { Schema, model } = mongoose;

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    startDate: {
      type: Date,
      required: true,
    },

    endDate: {
      type: Date,
      required: true,
    },

    status: {
      type: String,
      enum: TASK_STATUS,
      default: "TODO",
    },

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "LOW",
    },

    userStory: {
      type: Schema.Types.ObjectId,
      ref: "UserStory",
      required: true,
    },

    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    validations: [
      {
        type: Schema.Types.ObjectId,
        ref: "Validation",
      },
    ],

    isValidated: {
      type: Boolean,
      default: false,
    },

    statusHistory: [statusHistorySchema],
  },
  {
    timestamps: true,
  }
);

taskSchema.index({ userStory: 1, title: 1 }, { unique: true });

const Task = model("Task", taskSchema);

export default Task;