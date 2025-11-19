import mongoose from "mongoose";

const statusHistorySchema = new mongoose.Schema({
  idHistStatut: { type: String, required: true, unique: true },
  dateStatut: { type: Date },
  statut: { type: String, enum: ["A_FAIRE", "EN_COURS", "FAIT", "TERMINEE"] },
  idTache: { type: String, ref: "Task" },
  idUserStory: { type: String, ref: "UserStory" },
  idUser: { type: String, ref: "User" },
});

export const StatusHistory = mongoose.model("StatusHistory", statusHistorySchema);
