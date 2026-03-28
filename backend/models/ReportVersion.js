import mongoose from "mongoose";

const reportVersionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  fileName: { type: String, required: true },
  storedFileName: { type: String, required: true },
  path: { type: String, required: true },
  versionNumber: { type: Number, default: 1 },
  submissionDate: { type: Date, default: Date.now },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project", required: true },
  isValidated: { type: Boolean, default: false },
  validations: [{ type: mongoose.Schema.Types.ObjectId, ref: "Validation" }],
  fileSize: { type: Number },
  mimeType: { type: String },
  downloadCount: { type: Number, default: 0 }
}, {
  timestamps: true
});

// Index for faster queries
reportVersionSchema.index({ projectId: 1, versionNumber: -1 });
reportVersionSchema.index({ submissionDate: -1 });

export const ReportVersion = mongoose.model("ReportVersion", reportVersionSchema);