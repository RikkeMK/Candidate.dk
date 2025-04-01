import { Types } from "mongoose";

/*===============================================
=          Type definition for Candidate model           =
===============================================*/

export type CandidateType = {
  _id: string | Types.ObjectId;
  userId?: {
    firstName: string;
    lastName: string;
    _id?: string | Types.ObjectId;
  };
  educationId?: {
    title: string;
    _id?: string | Types.ObjectId;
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
  languages?: (string | Types.ObjectId)[];
  age?: number;
  city?: string;
  postalCode?: string;
  skills?: (string | Types.ObjectId)[];
  programs?: (string | Types.ObjectId)[];
  personalCompetences?: (string | Types.ObjectId)[];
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
    question?: string | Types.ObjectId;
    answer?: string;
  }[];
};
