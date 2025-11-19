import mongoose from "mongoose";

const validationSchema = new mongoose.Schema(
  {
    isValid: { type: Boolean, required: true },

    validationDate: { type: Date, default: Date.now },

    comment: { type: String },

    taskId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Task",
    },

    supervisorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User", // academic or company supervisor
    },

    studentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
  },
);

export const Validation = mongoose.model("Validation", validationSchema);
