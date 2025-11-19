import mongoose from "mongoose";

const projectSchema = new mongoose.Schema({
  idProjet: { type: String, required: true, unique: true },
  titre: { type: String, required: true },
  description: { type: String },
  idEtudiant: { type: String, ref: "User" },
  idEncadrantUniv: { type: String, ref: "User" },
  idEncadrantEntr: { type: String, ref: "User" },
});

export const Project = mongoose.model("Project", projectSchema);
