import { useMemo } from "react";
import type { PopulatedCandidateType } from "~/components/candidate-profile/CandidateProfile";

export function useProfileCompleteness(candidate?: PopulatedCandidateType) {
  return useMemo(() => {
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
        isComplete: Boolean(
          candidate?.prompts && candidate?.prompts.length > 0,
        ),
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

    if (!candidate) {
      return {
        completionPercentage: 0,
        completedSections: 0,
        totalSections: sections.length,
        incompleteSections: [],
      };
    }

    const completed = sections.filter((section) => section.isComplete);
    const incomplete = sections.filter((section) => !section.isComplete);
    const percentage = Math.round((completed.length / sections.length) * 100);

    const hasPersonalVideo = Boolean(candidate.video);

    return {
      completionPercentage: percentage,
      completedSections: completed.length,
      totalSections: sections.length,
      incompleteSections: incomplete,
      completedSectionsList: completed,
      hasPersonalVideo,
    };
  }, [candidate]);
}
