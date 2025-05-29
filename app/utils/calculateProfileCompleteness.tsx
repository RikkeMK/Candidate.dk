import type { PopulatedCandidateType } from "~/components/candidate-profile/CandidateProfile";

export type CandidateForCompletion = {
  userId?: {
    firstName?: string;
    lastName?: string;
    avatar?: string;
  };
  description?: string;
  seeking?: any;
  skills?: any[];
  programs?: any[];
  timeline?: any[];
  internship?: {
    start?: Date | string;
    end?: Date | string;
  };
  fullTime?: {
    searching?: boolean;
  };
  partTime?: {
    searching?: boolean;
  };
  projects?: any[];
  prompts?: any[];
  attachments?: any[];
};

export function calculateProfileCompleteness(
  candidate?: CandidateForCompletion | PopulatedCandidateType,
) {
  if (!candidate) {
    return {
      completionPercentage: 0,
      completedSections: 0,
      totalSections: 10,
    };
  }

  const sections = [
    {
      name: "Personal Details",
      isComplete: Boolean(
        candidate?.userId?.firstName && candidate?.userId?.lastName,
      ),
      editPath: "general",
    },
    {
      name: "Profile Picture",
      isComplete: Boolean(candidate?.userId?.avatar),
      editPath: "general",
    },
    {
      name: "Introduction",
      isComplete: Boolean(candidate?.description && candidate?.seeking),
      editPath: "edit-introduction",
    },
    {
      name: "Skills",
      isComplete: Boolean(candidate?.skills && candidate?.skills.length > 0),
      editPath: "edit-skills",
    },
    {
      name: "Tools & Programs",
      isComplete: Boolean(
        candidate?.programs && candidate?.programs.length > 0,
      ),
      editPath: "edit-skills",
    },
    {
      name: "Experience timeline",
      isComplete: Boolean(
        candidate?.timeline && candidate?.timeline.length > 0,
      ),
      editPath: "edit-timeline",
    },
    {
      name: "Internship Period",
      isComplete: Boolean(
        (candidate?.internship?.start && candidate?.internship?.end) ||
          candidate?.fullTime?.searching ||
          candidate?.partTime?.searching,
      ),
      editPath: "edit-internship-period",
    },
    {
      name: "Project",
      isComplete: Boolean(
        candidate?.projects && candidate?.projects.length > 0,
      ),
      editPath: "add-project",
    },
    {
      name: "Get to Know Me",
      isComplete: Boolean(candidate?.prompts && candidate?.prompts.length > 0),
      editPath: "edit-get-to-know-me",
    },
    {
      name: "Attachments",
      isComplete: Boolean(
        candidate?.attachments && candidate?.attachments.length > 0,
      ),
      editPath: "edit-attachments",
    },
  ];

  const completed = sections.filter((section) => section.isComplete);
  const percentage = Math.round((completed.length / sections.length) * 100);

  return {
    completionPercentage: percentage,
    completedSections: completed.length,
    totalSections: sections.length,
  };
}
