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
import type { CandidateType } from "~/types/Candidate";
import { Outlet } from "react-router";

export type ViewMode = "public" | "owner";

interface CandidateProfileProps {
  candidate: CandidateType;
  viewMode: ViewMode;
}

export default function CandidateProfile({
  candidate,
  viewMode,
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
            firstName={candidate?.userId?.firstName}
            lastName={candidate?.userId?.lastName}
            education={candidate?.educationId?.title}
            // languages={candidate?.languages?.map((lang) => lang.title)}
            age={candidate?.age}
            city={candidate?.city}
            postalCode={candidate?.postalCode}
            portfolioLink={candidate?.portfolioLink}
            externalLinks={candidate?.externalLinks}
            editable={isOwner}
          />

          {isOwner && <ToggleProfileVisibility />}
          <Abilities
            candidateId={candidate._id.toString()}
            editable={isOwner}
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

          <SimilarCandidates />
        </div>
        <Outlet />
      </div>
    </>
  );
}
