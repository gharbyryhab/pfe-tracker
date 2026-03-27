// models/Log.js
import mongoose from "mongoose";

const logSchema = new mongoose.Schema({
  eventType: { 
    type: String, 
    enum: [
      
      "CREATION", 
      "UPDATE", 
      "VALIDATION", 
      "MEETING", 
      "REPORT_SUBMISSION",
      //  pour reports
      "REPORT_DELETION",
      "REPORT_UPDATE", 
      "REPORT_DOWNLOAD",
      "REPORT_FILE_REPLACED",
      "REPORT_VALIDATION"
    ], 
    required: true 
  },
  eventDate: { 
    type: Date, 
    default: Date.now,
    required: true
  },
  description: { 
    type: String,
    required: true
  },
  projectId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Project" 
  },
  userId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  },
  metadata: { 
    type: mongoose.Schema.Types.Mixed,
    default: {}
  }
}, {
  timestamps: true
});

// Index pour les requêtes fréquentes
logSchema.index({ eventType: 1, eventDate: -1 });
logSchema.index({ projectId: 1, eventDate: -1 });
logSchema.index({ userId: 1, eventDate: -1 });

export const Log = mongoose.model("Log", logSchema);