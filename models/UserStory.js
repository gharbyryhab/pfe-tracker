import mongoose from "mongoose";

const userStorySchema = new mongoose.Schema(
  {
    title: { type: String, required: true },

    description: { type: String },

    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
    },

    startDate: { type: Date },

    endDate: { type: Date },

    status: {
      type: String,
      enum: ["TODO", "IN_PROGRESS", "BLOCKED", "DONE"],
      default: "TODO",
    },

    sprintId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sprint",
    },
  },
);

export const UserStory = mongoose.model("UserStory", userStorySchema);
