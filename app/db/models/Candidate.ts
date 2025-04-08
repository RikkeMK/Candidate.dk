import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes, Ref, ArrayRef } from "~/lib/mongooseTypes";
import type { UserDB } from "./User";
import type { EducationDB } from "./Education";
import type { LanguageDB } from "./Language";
import type { PersonalCompetenceDB } from "./PersonalCompetences";
import type { ProgramDB } from "./Program";
import type { PromptDB } from "./Prompt";
import type { SkillDB } from "./Skill";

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

// Define the base type without _id and without populated references
type CandidateBase = Omit<InferSchemaType<typeof candidateSchema>, 
  'userId' | 'educationId' | 'languages' | 'skills' | 'programs' | 'personalCompetences' | 'prompts'> & {
  userId: Types.ObjectId;
  educationId?: Types.ObjectId;
  languages: Types.ObjectId[];
  skills: Types.ObjectId[];
  programs: Types.ObjectId[];
  personalCompetences: Types.ObjectId[];
  prompts: {
    question: Types.ObjectId;
    answer: string;
  }[];
};

// Define the populated version of the Candidate type
interface CandidatePopulated extends Omit<CandidateBase,
  'userId' | 'educationId' | 'languages' | 'skills' | 'programs' | 'personalCompetences' | 'prompts'> {
  userId: Ref<UserDB>;
  educationId?: Ref<EducationDB>;
  languages: ArrayRef<LanguageDB>;
  skills: ArrayRef<SkillDB>;
  programs: ArrayRef<ProgramDB>;
  personalCompetences: ArrayRef<PersonalCompetenceDB>;
  prompts: {
    question: Ref<PromptDB>;
    answer: string;
  }[];
}

// Create and export the types for this model
export type CandidateTypes = CreateModelTypes<CandidateBase, CandidatePopulated>;

// Export the specific types for different use cases
export type CandidateDB = CandidateTypes['DBType']; // For database operations
export type CandidateSerialized = CandidateTypes['SerializedType']; // For client-side data
export type CandidatePopulatedDB = CandidateTypes['PopulatedType']; // For populated queries

// Export the model
export default model<CandidateDB>("Candidate", candidateSchema);
