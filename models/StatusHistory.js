import mongoose from "mongoose";

const { Schema } = mongoose;

// Statuts autorisés (conformes UML et cahier de charge)
export const TASK_STATUS = ["TODO", "IN_PROGRESS", "STANDBY", "DONE"];

const statusHistorySchema = new Schema(
  {
    fromStatus: {
      type: String,
      enum: TASK_STATUS,
    },
    toStatus: {
      type: String,
      enum: TASK_STATUS,
      required: true,
    },
    changedAt: {
      type: Date,
      default: Date.now,
    },
    changedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      trim: true,
    },
  },
  { _id: false } // un historique n’a pas besoin d’un _id
);

export default statusHistorySchema;

