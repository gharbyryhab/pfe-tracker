import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema(
  {
    title: { type: String },

    date: { type: Date },

    time: { type: String }, // e.g. "14:00"

    location: { type: String },

    sheetStatus: { type: String }, // validation by academic supervisor

    agenda: { type: String },

    agendaColor: { type: String },

    summary: { type: String },

    projectId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Project",
    },
  },
);

export const Meeting = mongoose.model("Meeting", meetingSchema);
