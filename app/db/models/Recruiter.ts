import mongoose, { model, Types } from "mongoose";
import type { ModelType } from "~/db/types";
const { Schema } = mongoose;

import {
  DESCRIPTION_MAX_LENGTH,
  MATCHAGENTS_MAX_LENGTH,
  SKILLS_MAX_LENGTH,
} from "../../utils/constants";

const recruiterSchema = new Schema(
  {
    userId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    // Add embedded contact persons
    contactPersons: [
      {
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
    ],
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
    visible: { type: Boolean, required: true, default: false },
    blocked: {
      type: Boolean,
      default: false,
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
      type: [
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
              (input: string) => input.length <= SKILLS_MAX_LENGTH,
              `Max ${SKILLS_MAX_LENGTH} skills`,
            ],
          },
          sendEmail: {
            type: Boolean,
            default: false,
          },
        },
      ],
      validate: [
        (input: string) => input.length <= MATCHAGENTS_MAX_LENGTH,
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
    skills: [
      {
        type: Schema.Types.ObjectId,
        ref: "Skill",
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
        validator: (v) =>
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

// Sub-document types (inline schemas generate _id at runtime)
export type MatchAgentType = {
  _id: string;
  title?: string | null;
  skills: string[];
  sendEmail: boolean;
};

export type ContactPersonType = {
  _id: string;
  firstName: string;
  lastName: string;
  email: string;
  jobTitle?: string | null;
  avatar?: string | null;
  isPrimary: boolean;
};

// Override sub-document array fields to avoid Mongoose union-type inference
type RawRecruiterType = ModelType<typeof recruiterSchema>;
export type RecruiterType = Omit<
  RawRecruiterType,
  "matchAgent" | "contactPersons"
> & {
  matchAgent: MatchAgentType[];
  contactPersons: ContactPersonType[];
};

// Export the model
export default model<RecruiterType>("Recruiter", recruiterSchema);
