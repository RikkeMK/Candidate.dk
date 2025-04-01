import { Types } from "mongoose";

/*===============================================
=          Type definition for Candidate model           =
===============================================*/

export type CandidateType = {
  _id: Types.ObjectId;
  userId?: {
    firstName: string;
    lastName: string;
  };
  educationId?: {
    title: string;
  };
  description?: string;
  seeking?: string;
  internship?: {
    start?: Date;
    end?: Date;
    searching?: boolean;
  };
  fullTime?: {
    searching?: boolean;
  };
  partTime?: {
    searching?: boolean;
  };
  visible?: boolean;
  linkedinLink?: string;
  externalLinks?: string[];
  portfolioLink?: string;
  languages?: Types.ObjectId[];
  age?: number;
  city?: string;
  postalCode?: string;
  skills?: Types.ObjectId[];
  programs?: Types.ObjectId[];
  personalCompetences?: Types.ObjectId[];
  video?: string;
  theme?: string;
  projects?: {
    title?: string;
    slug?: string;
    image?: string;
    description?: string;
    link?: string;
  }[];
  timeline?: {
    start?: Date;
    end?: Date;
    eventtype?: string;
    title?: string;
    place?: string;
    description?: string;
  }[];
  attachments?: {
    title?: string;
    file?: string;
  }[];
  prompts?: {
    question?: Types.ObjectId;
    answer?: string;
  }[];
};
