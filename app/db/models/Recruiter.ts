import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes, Ref, ArrayRef } from "~/lib/mongooseTypes";
import { DESCRIPTION_MAX_LENGTH, MATCHAGENTS_MAX_LENGTH, SKILLS_MAX_LENGTH } from "../../utils/constants";
import type { UserDB } from "./User";
import type { CandidateDB } from "./Candidate";
import type { SkillDB } from "./Skill";
import type { BenefitDB } from "./Benefit";

const { Schema } = mongoose;

// Define schema for contact persons
const contactPersonSchema = new Schema(
  {
    id: {
      type: String,
      required: true,
    },
    firstName: {
      type: String,
      trim: true,
      required: [true, "First name is required"],
    },
    lastName: {
      type: String,
      trim: true,
      required: [true, "Last name is required"],
    },
    jobTitle: {
      type: String,
      trim: true,
      minLength: [2, "Job title must be at least 2 characters long."],
    },
    email: {
      type: String,
      trim: true,
      required: [true, "Email is required"],
    },
    avatar: {
      type: String,
    },
    isPrimary: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

// Define schema for match agent
const matchAgentSchema = new Schema(
  {
    title: {
      type: String,
      minLength: [2, "Title must be at least 2 characters long."],
      maxLength: [30, "Title must be at most 30 characters long."],
    },
    skills: {
      type: [Schema.Types.ObjectId],
      ref: "Skill",
      validate: [
        (input: any[]) => input.length <= SKILLS_MAX_LENGTH,
        `Max ${SKILLS_MAX_LENGTH} skills`,
      ],
    },
    sendEmail: {
      type: Boolean,
      default: false,
    },
  },
  { _id: false }
);

const recruiterSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    contactPersons: [contactPersonSchema],
    bookmarkedCandidates: [
      {
        type: Schema.Types.ObjectId,
        ref: "Candidate",
      },
    ],
    adminVerified: {
      type: Boolean,
      required: true,
      default: false,
    },
    visible: { 
      type: Boolean, 
      required: true, 
      default: false 
    },
    phoneNumber: {
      type: String,
      trim: true,
      minLength: [8, "Phone number must be at least 8 characters long."],
    },
    companyName: {
      type: String,
      required: [true, "Please enter your company's name"],
      trim: true,
      minLength: [2, "Company name must be at least 2 characters long."],
    },
    description: {
      type: String,
      maxLength: [
        DESCRIPTION_MAX_LENGTH,
        "Description is too long. Maximum allowed is 280 characters.",
      ],
    },
    jobTitle: {
      type: String,
      trim: true,
      minLength: [2, "Job title must be at least 2 characters long."],
    },
    address: {
      city: {
        type: String,
        trim: true,
        required: [true, "Please enter your city"],
      },
      postalCode: {
        type: String,
        trim: true,
        minLength: [4, "Postal code must be 4 numbers"],
        maxLength: [4, "Postal code must be 4 numbers"],
        required: [true, "Please enter your postal code"],
      },
      street: {
        type: String,
        trim: true,
        required: [true, "Please enter your street"],
      },
    },
    fullTime: {
      type: {
        searching: { type: Boolean, required: true },
      },
    },
    partTime: {
      type: {
        searching: { type: Boolean, required: true },
      },
    },
    internship: {
      type: {
        start: {
          type: Date,
          required: [
            function (this: any) {
              return this.searching;
            },
            "You need to provide a start date if you are looking for an internship.",
          ],
        },
        end: {
          type: Date,
          required: [
            function (this: any) {
              return this.searching;
            },
            "You need to provide an end date if you are looking for an internship.",
          ],
        },
        searching: { type: Boolean, required: true },
      },
    },
    internDescription: {
      type: String,
      maxLength: [
        DESCRIPTION_MAX_LENGTH,
        "Description is too long. Maximum allowed is 280 characters.",
      ],
    },
    matchAgent: {
      type: [matchAgentSchema],
      validate: [
        (input: any[]) => input.length <= MATCHAGENTS_MAX_LENGTH,
        `Max ${MATCHAGENTS_MAX_LENGTH} match agents`,
      ],
    },
    workLocation: {
      type: String,
      enum: ["remote", "onsite", "hybrid"],
      default: "onsite",
    },
    benefits: [
      {
        type: Schema.Types.ObjectId,
        ref: "Benefit",
      },
    ],
    companyWebsiteLink: {
      type: String,
      trim: true,
    },
    applyLink: {
      type: String,
      trim: true,
    },
    jobPostsLinks: {
      type: [String],
      trim: true,
    },
    video: {
      type: String,
      validate: {
        validator: (v: string) =>
          /^(https?:\/\/)?(www\.youtube\.com|youtu\.?be)\/.+$/i.test(v),
        message: (props) => `${props.value} is not a valid YouTube link!`,
      },
      trim: true,
    },
    companyImage: {
      type: String,
    },
    userAgent: {
      type: [String],
    },
  },
  { timestamps: true },
);

// Indexing for text search on address, description, and companyName
recruiterSchema.index({
  "address.city": "text",
  "address.street": "text",
  description: "text",
  companyName: "text",
  userId: 1,
});

// Define the match agent with typed skills
interface MatchAgentWithIdSkills {
  title: string;
  skills: Types.ObjectId[];
  sendEmail?: boolean;
}

interface MatchAgentWithPopulatedSkills {
  title: string;
  skills: ArrayRef<SkillDB>;
  sendEmail?: boolean;
}

// Define the base type without _id and without populated references
type RecruiterBase = Omit<InferSchemaType<typeof recruiterSchema>,
  'userId' | 'bookmarkedCandidates' | 'benefits' | 'matchAgent'> & {
  userId: Types.ObjectId;
  bookmarkedCandidates: Types.ObjectId[];
  benefits: Types.ObjectId[];
  matchAgent: MatchAgentWithIdSkills[];
};

// Define the populated version of the Recruiter type
interface RecruiterPopulated extends Omit<RecruiterBase, 
  'userId' | 'bookmarkedCandidates' | 'benefits' | 'matchAgent'> {
  userId: Ref<UserDB>;
  bookmarkedCandidates: ArrayRef<CandidateDB>;
  benefits: ArrayRef<BenefitDB>;
  matchAgent: MatchAgentWithPopulatedSkills[];
}

// Create and export the types for this model
export type RecruiterTypes = CreateModelTypes<RecruiterBase, RecruiterPopulated>;

// Export the specific types for different use cases
export type RecruiterDB = RecruiterTypes['DBType']; // For database operations
export type RecruiterSerialized = RecruiterTypes['SerializedType']; // For client-side data
export type RecruiterPopulatedDB = RecruiterTypes['PopulatedType']; // For populated queries

// Export the model
export default model<RecruiterDB>("Recruiter", recruiterSchema);
