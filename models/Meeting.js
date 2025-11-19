import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
  title: { type: String, required: true },
  date: { type: Date },
  time: { type: String },
  location: { type: String },
  status: { type: String },
  agenda: { type: String },
  agendaColor: { type: String },
  report: { type: String },
  projectId: { type: mongoose.Schema.Types.ObjectId, ref: "Project" },
});

export const Meeting = mongoose.model("Meeting", meetingSchema);
