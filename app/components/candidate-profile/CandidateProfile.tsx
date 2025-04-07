import Abilities from "./Abilities";
import FeaturedProjects from "./FeaturedProjects";
import IntroductionCard from "./IntroductionCard";
import SimilarCandidates from "./SimilarCandidates";
import AttachmentsCard from "./AttachmentsCard";
import PersonalVideo from "./PersonalVideo";
import Prompts from "./Prompts";
import Timeline from "./Timeline";
import PersonalDetails from "./PersonalDetails/PersonalDetails";
import { Button } from "~/components/ui/button";
import ToggleProfileVisibility from "./ToggleProfileVisibility";
import CoverImage from "./CoverImage";
import { objectIdToString } from "~/lib/objectId";
import type { CandidateType } from "~/db/models/Candidate";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";

export type ViewMode = "public" | "owner";

interface CandidateProfileProps {
  // Assuming that userId and educationId have been populated on the candidate object
  candidate: Omit<CandidateType, "userId" | "educationId"> & {
    userId?: UserType;
    educationId?: EducationType;
  };
  viewMode: ViewMode;
  similarCandidates: CandidateType[];
}

export default function CandidateProfile({
  candidate,
  viewMode,
  similarCandidates,
}: CandidateProfileProps) {
  // Determine if the current user is the owner of the profile
  const isOwner = viewMode === "owner";

  const formatDate = (dateString?: Date | string | null): string => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-GB");
  };

  return (
    <>
      <CoverImage src="https://t4.ftcdn.net/jpg/04/61/47/03/360_F_461470323_6TMQSkCCs9XQoTtyer8VCsFypxwRiDGU.jpg" />

      <div className="mx-40 grid grid-cols-1 gap-6 p-6 md:grid-cols-[1fr_2fr_1fr]">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          <PersonalDetails
            firstName={candidate?.userId.firstName}
            lastName={candidate?.userId?.lastName}
            education={candidate?.educationId?.title}
          />

          {isOwner && <ToggleProfileVisibility />}
          <Abilities
            editable={isOwner}
            candidateId={objectIdToString(candidate._id)}
            skills={candidate?.skills || []}
            programs={candidate?.programs || []}
            personalCompetences={candidate?.personalCompetences || []}
          />
        </div>

        {/* Middle column */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold">
              Searching for an internship for fall 2025
            </h2>
            <span className="text-sm">
              {formatDate(candidate?.internship?.start)} -{" "}
              {formatDate(candidate?.internship?.end)}
            </span>
          </div>
          <IntroductionCard
            editable={isOwner}
            seeking={candidate?.seeking || ""}
            description={candidate?.description || ""}
          />
          <Timeline editable={isOwner} />

          <FeaturedProjects
            editable={isOwner}
            projects={candidate.projects || []}
          />

          <PersonalVideo editable={isOwner} />

          <div className="h-0.5 w-full bg-gray-400"></div>

          <Prompts editable={isOwner} />
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <div className="flex gap-2">
            {!isOwner && <Button>Contact me</Button>}
            {isOwner && <Button>Edit profile</Button>}
          </div>

          <AttachmentsCard />

          <SimilarCandidates candidates={similarCandidates} />
        </div>
      </div>
    </>
  );
}
