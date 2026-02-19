import mongoose, { model, type InferRawDocTypeFromSchema } from "mongoose";
import type { ModelType, StringifyObjectIds } from "~/db/types";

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
const timelineSchema = new mongoose.Schema({
  start: { type: Date, required: true },
  end: { type: Date },
  eventtype: {
    type: String,
    enum: ["education", "work", "volunteer"],
    default: "work",
  },
  title: { type: String, required: true },
  place: { type: String, required: true },
  description: { type: String },
});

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
    blocked: {
      type: Boolean,
      default: false,
    },
    description: {
      type: String,
      maxLength: [500, "Description must be at most 500 characters long."],
    },
    contactEmail: {
      type: String,
      trim: true,
      lowercase: true,
      match: [/@/, "Please provide a valid email address containing '@'."],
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
    embeddings: {
      type: [Number],
      select: false,
    },
  },
  { timestamps: true },
);

// Create index on userId for faster lookup
candidateSchema.index({ userId: 1 });

// Sub-document types
export type ProjectType = StringifyObjectIds<
  InferRawDocTypeFromSchema<typeof projectSchema>
>;

// timelineSchema does NOT have { _id: false }, so sub-docs get _id at runtime
export type TimelineItemType = StringifyObjectIds<
  InferRawDocTypeFromSchema<typeof timelineSchema>
> & { _id: string };

export type AttachmentType = StringifyObjectIds<
  InferRawDocTypeFromSchema<typeof attachmentSchema>
>;

export type CandidatePromptType = StringifyObjectIds<
  InferRawDocTypeFromSchema<typeof promptSchema>
>;

// Override sub-document array fields to avoid Mongoose union-type inference
type RawCandidateType = ModelType<typeof candidateSchema>;
export type CandidateType = Omit<
  RawCandidateType,
  "timeline" | "prompts" | "projects" | "attachments"
> & {
  timeline: TimelineItemType[];
  prompts: CandidatePromptType[];
  projects: ProjectType[];
  attachments: AttachmentType[];
};

// Export the model
export default model<CandidateType>("Candidate", candidateSchema);
