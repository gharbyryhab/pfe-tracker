import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
  date: {
    type: Date,
    required: true,
  },

  subject: {
    type: String,
    required: true,
  },

  //ordre du jour
  agenda: {
    type: String,
  },

  meetingSummary: {
    type: String,
  },

  taskId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Task",
  },

  reportVersionId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "ReportVersion",
  },
  
  // IdProjet: Reference to the Project model
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Project",
    required: true,
  },
});

export const Meeting = mongoose.model("Meeting", meetingSchema);
