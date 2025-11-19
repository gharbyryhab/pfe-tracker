import mongoose from "mongoose";

const logSchema = new mongoose.Schema(
  {
    eventType: {
      type: String,
      enum: ["CREATION", "UPDATE", "VALIDATION", "MEETING", "REPORT_UPLOAD"],
    },

    eventDate: { type: Date, default: Date.now },

    description: { type: String },

    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
    },
  },
);

export const Log = mongoose.model("Log", logSchema);
