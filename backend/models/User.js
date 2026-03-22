import mongoose from "mongoose";

const userSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, lowercase: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ["student", "academic_supervisor", "company_supervisor"],
    default: "student",
  },
  profilePhoto: { type: String, default: null }, // ← ajouté
});

export const User = mongoose.model("User", userSchema);