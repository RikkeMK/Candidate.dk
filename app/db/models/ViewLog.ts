import mongoose, { model, Types, type InferSchemaType } from "mongoose";

// Define a schema for the profile snapshot that will be embedded in the ViewLog
const profileSnapshotSchema = new mongoose.Schema(
  {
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
    fullTime: {
      searching: { type: Boolean },
    },
    partTime: {
      searching: { type: Boolean },
    },
    internship: {
      searching: { type: Boolean },
    },
    hasImage: {
      type: Boolean,
    },
    descriptionLength: {
      type: Number,
      default: 0, // Default to 0 if not provided
    },
  },
  { _id: false }, // Do not create separate _id for this subdocument
);

export const ViewLogSchema = new mongoose.Schema(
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

// Infer TypeScript type for the schema
export type ViewLogType = InferSchemaType<typeof ViewLogSchema> & {
  _id: Types.ObjectId;
};

export default model<ViewLogType>("ViewLog", ViewLogSchema);
