import mongoose from "mongoose";

const meetingSchema = new mongoose.Schema({
  idReunion: { type: String, required: true, unique: true },
  titre: { type: String },
  date: { type: Date },
  heure: { type: String },
  lieu: { type: String },
  etatFiche: { type: String },
  ordreDuJour: { type: String },
  ordreColour: { type: String },
  compteRendu: { type: String },
  idProjet: { type: String, ref: "Project" },
});

export const Meeting = mongoose.model("Meeting", meetingSchema);
