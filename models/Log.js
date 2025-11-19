import mongoose from "mongoose";

const logSchema = new mongoose.Schema({
  idJournal: { type: String, required: true, unique: true },
  typeEvenement: { type: String, enum: ["CREATION", "MODIFICATION", "VALIDATION", "REUNION", "DEPOT_RAPPORT"] },
  dateEvenement: { type: Date },
  description: { type: String },
  idProjet: { type: String, ref: "Project" },
});

export const Log = mongoose.model("Log", logSchema);
