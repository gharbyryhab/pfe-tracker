import mongoose from "mongoose";

const userStorySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "LOW" },
  startDate: { type: Date },
  endDate: { type: Date },
  status: { type: String, default: "TODO" },
  sprintId: { type: mongoose.Schema.Types.ObjectId, ref: "Sprint" },
});

export const UserStory = mongoose.model("UserStory", userStorySchema);
