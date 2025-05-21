import bcrypt from "bcryptjs";
import { model, Schema, Types, type InferSchemaType } from "mongoose";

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
      select: false,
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
    lastActive: {
      type: Date,
      default: Date.now,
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

export type UserType = InferSchemaType<typeof userSchema> & {
  _id: Types.ObjectId;
};

// Export the model
export default model<UserType>("User", userSchema);

// Helper function to check if a user is recently joined (within last 7 days)
export function isUserRecentlyJoined(createdAt?: Date | string): boolean {
  if (!createdAt) return false;

  const userCreationDate = new Date(createdAt);
  const currentDate = new Date();
  const oneWeekInMs = 7 * 24 * 60 * 60 * 1000;

  return currentDate.getTime() - userCreationDate.getTime() <= oneWeekInMs;
}
