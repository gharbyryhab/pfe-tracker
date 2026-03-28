import mongoose from "mongoose";

const userStorySchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "LOW" },
  startDate: { type: Date },
  endDate: { type: Date },
  sprintId: { type: mongoose.Schema.Types.ObjectId, ref: "Sprint" },
  isValidated: { type: Boolean, default: false },
  validations: [{ type: mongoose.Schema.Types.ObjectId, ref: "Validation" }],
});

export const UserStory = mongoose.model("UserStory", userStorySchema);
