import mongoose from "mongoose";

const validationSchema = new mongoose.Schema({
  status: { type: Boolean, default: false },
  validationDate: { type: Date },
  comment: { type: String },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
  supervisorId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
});

export const Validation = mongoose.model("Validation", validationSchema);
