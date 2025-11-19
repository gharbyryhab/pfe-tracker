import mongoose from "mongoose";

const validationSchema = new mongoose.Schema({
  idValidation: { type: String, required: true, unique: true },
  statutValidation: { type: Boolean },
  dateValidation: { type: Date },
  commentaire: { type: String },
  idTache: { type: String, ref: "Task" },
  idEncad: { type: String, ref: "User" },
  idUser: { type: String, ref: "User" },
});

export const Validation = mongoose.model("Validation", validationSchema);
