import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

// Define a schema for the profile snapshot that will be embedded in the ContactLog
const profileSnapshotSchema = new mongoose.Schema(
  {
    completionPercentage: {
      type: Number,
      default: 0, // Default to 0% if not provided
      min: 0,
      max: 100, // Ensure it is between 0 and 100
    },
    education: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Education",
      required: true,
    },
    skills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Skills",
        required: true,
      },
    ],
    programs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Programs",
        required: true,
      },
    ],
    hasImage: {
      type: Boolean,
    },
    descriptionLength: {
      type: Number,
      default: 0, // Default to 0 if not provided
    },
    attachmentCount: {
      type: Number,
    },
    hasVideo: {
      type: Boolean,
      default: false,
    },
    hasPortfolioLink: {
      type: Boolean,
      default: false,
    },
    hasProjects: {
      type: Boolean,
      default: false,
    },
    hasTimeline: {
      type: Boolean,
      default: false,
    },
    hasPrompts: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }, // Do not create separate _id for this subdocument
);

export const contactLogSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    recruiterId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    profileSnapshot: profileSnapshotSchema,
  },
  { timestamps: true },
);

export type ContactLogType = ModelType<typeof contactLogSchema>;

export default model<ContactLogType>("ContactLog", contactLogSchema);
