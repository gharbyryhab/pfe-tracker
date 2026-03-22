import mongoose from "mongoose";

const sprintSchema = new mongoose.Schema({
  name: { type: String, required: true, unique: true },
  description: { type: String },
  startDate: { type: Date },
  endDate: { type: Date },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
});

export const Sprint = mongoose.model("Sprint", sprintSchema);