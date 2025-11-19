import mongoose from "mongoose";

const reportVersionSchema = new mongoose.Schema(
  {
    reportTitle: { type: String },

    fileName: { type: String },

    filePath: { type: String },

    versionNumber: { type: Number, required: true },

    uploadDate: { type: Date, default: Date.now },

    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
      required: true,
    },
  },
);

export const ReportVersion = mongoose.model(
  "ReportVersion",
  reportVersionSchema
);
