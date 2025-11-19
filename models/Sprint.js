import mongoose from "mongoose";

const sprintSchema = new mongoose.Schema({
  idSprint: { type: String, required: true, unique: true },
  nom: { type: String, required: true },
  description: { type: String },
  dateDebut: { type: Date },
  dateFin: { type: Date },
  idProjet: { type: String, ref: "Project" },
});

export const Sprint = mongoose.model("Sprint", sprintSchema);
