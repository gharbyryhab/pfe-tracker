import mongoose from "mongoose";

const taskSchema = new mongoose.Schema({
  idTache: { type: String, required: true, unique: true },
  titre: { type: String, required: true },
  description: { type: String },
  dateDebut: { type: Date },
  dateFin: { type: Date },
  priorite: { type: String, enum: ["FAIBLE", "MOYENNE", "HAUTE"] },
  statut: { type: String },
  idUser: { type: String, ref: "User" },
});

export const Task = mongoose.model("Task", taskSchema);
