import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    email: {
      type: String,
      lowercase: true,
      required: [true, "Email is required"],
      trim: true,
      unique: true,
    },
    password: {
      type: String,
      // required: [true, "Password is required"],
    },
    firstName: {
      type: String,
      required: [true, "First name is required"],
    },
    lastName: {
      type: String,
      required: [true, "Last name is required"],
    },
    role: {
      type: String,
      enum: ["admin", "candidate", "recruiter"],
      required: [true, "Role is required"],
    },
    emailVerified: {
      type: Boolean,
      default: false,
    },
    lastLogin: {
      type: Date,
    },
    avatar: {
      type: String,
    },
    cover: {
      type: String,
    },
    resetToken: {
      type: String,
    },
  },
  { timestamps: true },
);

export default mongoose.model("User", userSchema);
