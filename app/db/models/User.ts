import bcrypt from "bcryptjs";
import { model, Schema, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

// Define the base User schema, without the ID and document methods
const userSchema = new Schema(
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
      enum: ["admin", "candidate", "recruiter", "intro"],
      required: [true, "Role is required"],
    },
    onboarded: {
      type: Boolean,
      default: false,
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

// Hash the password before saving
userSchema.pre("save", async function (next) {
  const user = this;

  if (!user.isModified("password")) {
    return next();
  }

  if (!user.password) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  user.password = await bcrypt.hash(user.password, salt);
  next();
});

// Define the base type without _id
type UserDoc = InferSchemaType<typeof userSchema>;

// Create and export the types for this model
export type UserTypes = CreateModelTypes<UserDoc>;

// Export the specific types for different use cases
export type UserDB = UserTypes['DBType']; // For database operations
export type UserSerialized = UserTypes['SerializedType']; // For client-side data
export type UserPopulated = UserTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<UserDB>("User", userSchema);
