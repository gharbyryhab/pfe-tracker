import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  startDate: { type: Date, required: true },
  endDate: { type: Date, required: true },
  priority: { type: String, enum: ["LOW", "MEDIUM", "HIGH"], default: "LOW" },
  status: { type: String, default: "TODO" },
  assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

export const Task = mongoose.model("Task", taskSchema);
