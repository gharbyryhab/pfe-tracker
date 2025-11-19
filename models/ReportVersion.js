import mongoose from "mongoose";

const reportVersionSchema = new mongoose.Schema({
  idVersionRapport: { type: String, required: true, unique: true },
  titreRapport: { type: String },
  nomFichier: { type: String },
  chemin: { type: String },
  numVersion: { type: Number },
  dateDepot: { type: Date },
  idProjet: { type: String, ref: "Project" },
});

export const ReportVersion = mongoose.model("ReportVersion", reportVersionSchema);
