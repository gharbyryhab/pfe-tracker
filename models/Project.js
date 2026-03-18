import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String },
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    unique: true,
  },
  academicSupervisorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  companySupervisorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

export const Project = mongoose.model("Project", projectSchema);
