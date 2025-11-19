import mongoose from "mongoose";

const userStorySchema = new mongoose.Schema({
  idUserStory: { type: String, required: true, unique: true },
  titre: { type: String, required: true },
  description: { type: String },
  priorite: { type: String, enum: ["FAIBLE", "MOYENNE", "HAUTE"] },
  dateDebut: { type: Date },
  dateFin: { type: Date },
  statut: { type: String },
  idSprint: { type: String, ref: "Sprint" },
});

export const UserStory = mongoose.model("UserStory", userStorySchema);
