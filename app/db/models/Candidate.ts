import mongoose, { model, type InferSchemaType } from "mongoose";
import type { UserType } from "./User";
import type { EducationType } from "./Education";

// Sub-schema for Projects
const projectSchema = new mongoose.Schema(
  {
    title: { type: String },
    slug: { type: String },
    image: { type: String },
    description: { type: String },
    link: { type: String },
  },
  { _id: false },
);

// Sub-schema for Timeline
const timelineSchema = new mongoose.Schema(
  {
    start: { type: Date },
    end: { type: Date },
    eventtype: { type: String },
    title: { type: String },
    place: { type: String },
    description: { type: String },
  },
  { _id: false },
);

// Sub-schema for Attachments
const attachmentSchema = new mongoose.Schema(
  {
    title: { type: String },
    file: { type: String },
  },
  { _id: false },
);

// Sub-schema for Prompts
const promptSchema = new mongoose.Schema(
  {
    question: { type: mongoose.Schema.Types.ObjectId, ref: "Prompt" },
    answer: { type: String },
  },
  { _id: false },
);

const candidateSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    educationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Education",
    },
    visible: {
      type: Boolean,
      default: true,
    },
    description: {
      type: String,
      maxLength: [500, "Description must be at most 500 characters long."],
    },
    seeking: {
      type: String,
      maxLength: [500, "Seeking must be at most 500 characters long."],
    },
    fullTime: {
      searching: { type: Boolean, default: false },
    },
    partTime: {
      searching: { type: Boolean, default: false },
    },
    internship: {
      start: { type: Date },
      end: { type: Date },
      searching: { type: Boolean, default: false },
    },
    linkedinLink: {
      type: String,
    },
    externalLinks: [
      {
        type: String,
      },
    ],
    portfolioLink: {
      type: String,
    },
    languages: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Language",
      },
    ],
    age: {
      type: Number,
    },
    city: {
      type: String,
    },
    postalCode: {
      type: String,
    },
    skills: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Skill",
      },
    ],
    programs: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Program",
      },
    ],
    personalCompetences: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: "PersonalCompetences",
      },
    ],
    video: {
      type: String,
    },
    theme: {
      type: String,
    },
    projects: [projectSchema],
    timeline: [timelineSchema],
    attachments: [attachmentSchema],
    prompts: [promptSchema],
  },
  { timestamps: true },
);

// Create index on userId for faster lookup
candidateSchema.index({ userId: 1 });

// Infer TypeScript type for the schema
export type CandidateType = InferSchemaType<typeof candidateSchema> & {
  _id: mongoose.Types.ObjectId;
  userId: UserType;
  educationId: EducationType;
};

// Export the model
export default model<CandidateType>("Candidate", candidateSchema);
