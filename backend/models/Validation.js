import mongoose from "mongoose";

const validationSchema = new mongoose.Schema({
  status: { type: Boolean, default: false },
  validationDate: { type: Date },
  comment: { type: String },
  taskId: { type: mongoose.Schema.Types.ObjectId, ref: "Task" },
  reportVersionId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "ReportVersion" 
  },
  userStoryId: { 
  type: mongoose.Schema.Types.ObjectId, 
  ref: "UserStory" 
},
  academicSupervisorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  },
  companySupervisorId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "User" 
  },
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  meetingId: { 
    type: mongoose.Schema.Types.ObjectId, 
    ref: "Meeting" 
  },},
   {
  timestamps: true,
});

export const Validation = mongoose.model("Validation", validationSchema);
