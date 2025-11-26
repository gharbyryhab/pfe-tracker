import mongoose from "mongoose";
import statusHistorySchema, { TASK_STATUS } from "./StatusHistory.js";

const { Schema, model } = mongoose;

const taskSchema = new Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    description: {
      type: String,
      trim: true,
    },

    // Statut principal de la tâche
    status: {
      type: String,
      enum: TASK_STATUS,
      default: "TODO",
    },

    // Priorité demandée dans l’UML
    priority: {
      type: String,
      enum: ["LOW", "MEDIUM", "HIGH"],
      default: "LOW",
    },

    // Lien avec User Story (obligatoire)
    userStory: {
      type: Schema.Types.ObjectId,
      ref: "UserStory",
      required: true,
    },

    // Étudiant assigné à la tâche
    assignedTo: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    // Liste des validations (équipe D)
    validations: [
      {
        type: Schema.Types.ObjectId,
        ref: "Validation",
      },
    ],

    isValidated: { 
     type: Boolean, 
     default: false 
    },

    // Historique du workflow
    statusHistory: [statusHistorySchema],
 },
  {
    timestamps: true,
  }
);

const Task = model("Task", taskSchema);

export default Task;
