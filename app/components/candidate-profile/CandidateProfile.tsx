import Abilities from "./Abilities";
import FeaturedProjects from "./FeaturedProjects";
import IntroductionCard from "./IntroductionCard";
import SimilarCandidates from "./SimilarCandidates";
import AttachmentsCard from "./AttachmentsCard";
import PersonalVideo from "./PersonalVideo";
import Prompts from "./Prompts";
import Timeline from "./Timeline";
import PersonalDetails from "./PersonalDetails/PersonalDetails";
import InternshipPeriod from "./InternshipPeriod";

import { Button } from "~/components/ui/button";
import ToggleProfileVisibility from "./ToggleProfileVisibility";
import CoverImage from "./CoverImage";
import { objectIdToString } from "~/lib/objectId";
import { Link } from "react-router";

import type { CandidateType } from "~/db/models/Candidate";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { LanguageType } from "~/db/models/Language";
import type { PromptType } from "~/db/models/Prompt";
export type ViewMode = "public" | "owner";

export type PopulatedCandidateType = Omit<
  CandidateType,
  | "userId"
  | "educationId"
  | "skills"
  | "programs"
  | "personalCompetences"
  | "languages"
  | "prompts"
> & {
  userId?: UserType;
  educationId?: EducationType;
  skills?: SkillType[];
  programs?: ProgramType[];
  personalCompetences?: PersonalCompetenceType[];
  languages?: LanguageType[];
  prompts?: PromptType[];
};

interface CandidateProfileProps {
  candidate: PopulatedCandidateType;
  viewMode: ViewMode;
  similarCandidates: Pick<
    PopulatedCandidateType,
    "_id" | "userId" | "educationId"
  >[];
  currentUser?: UserType;
}

export default function CandidateProfile({
  candidate,
  viewMode,
  similarCandidates,
  currentUser,
}: CandidateProfileProps) {
  const isOwner = viewMode === "owner";

  const isPublicAndOwner =
    viewMode === "public" &&
    currentUser &&
    objectIdToString(candidate.userId?._id) ===
      objectIdToString(currentUser._id);

  const canShowEditOrPreviewButton = isOwner || isPublicAndOwner;

  const profileLink = isOwner
    ? `/candidates/${objectIdToString(candidate._id)}`
    : `/my-profile`;

  const editButtonText = isOwner ? "Preview profile" : "Edit profile";

  const formatDate = (dateString?: Date | string | null): string => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-GB");
  };

  // Extract language titles from the language objects
  const languageTitles = candidate?.languages?.map((lang) => lang.title) || [];

  return (
    <>
      <div className="relative">
        <CoverImage
          src={
            candidate?.userId?.cover ||
            "https://t4.ftcdn.net/jpg/04/61/47/03/360_F_461470323_6TMQSkCCs9XQoTtyer8VCsFypxwRiDGU.jpg"
          }
          alt={`${candidate?.userId?.firstName}'s cover image`}
          isOwner={isOwner}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 p-4 md:mx-8 md:grid-cols-[1fr_1.5fr] lg:mx-40 lg:grid-cols-[1fr_2fr_1fr]">
        {/* Mobile - Top Section */}
        <div className="order-1 -mt-20 md:hidden">
          <PersonalDetails
            firstName={candidate?.userId?.firstName}
            lastName={candidate?.userId?.lastName}
            education={candidate?.educationId?.title}
            languages={languageTitles}
            age={candidate?.age}
            city={candidate?.city}
            postalCode={candidate?.postalCode}
            portfolioLink={candidate?.portfolioLink}
            externalLinks={candidate?.externalLinks}
            editable={isOwner}
            avatar={candidate?.userId?.avatar ?? undefined}
            viewMode={viewMode}
            editable={isOwner}
          />
        </div>

        <div className="order-2 md:hidden">
          {isOwner && (
            <ToggleProfileVisibility
              candidateId={objectIdToString(candidate._id)}
              visible={candidate.visible}
            />
          )}
        </div>

        <div className="order-3 md:hidden">
          <div className="flex flex-col">
            <InternshipPeriod
              start={candidate?.internship?.start}
              end={candidate?.internship?.end}
              fullTime={candidate?.fullTime?.searching}
              partTime={candidate?.partTime?.searching}
              editable={isOwner}
            />
          </div>
        </div>

        {/* ✅ Edit/Preview Button for Mobile */}
        {canShowEditOrPreviewButton && (
          <div className="order-4 md:hidden">
            <Link to={profileLink}>
              <Button>{editButtonText}</Button>
            </Link>
          </div>
        )}

        {/* Remaining Mobile Sections */}
        <div className="order-5 md:hidden">
          <IntroductionCard
            editable={isOwner}
            seeking={candidate?.seeking || ""}
            description={candidate?.description || ""}
          />
        </div>
        <div className="order-6 md:hidden">
          <Abilities
            editable={isOwner}
            candidateId={objectIdToString(candidate._id)}
            skills={candidate?.skills || []}
            programs={candidate?.programs || []}
            personalCompetences={candidate?.personalCompetences || []}
          />
        </div>
        <div className="order-8 md:hidden">
          <Timeline editable={isOwner} timeline={candidate.timeline || []} />
        </div>
        <div className="order-9 md:hidden">
          <PersonalVideo editable={isOwner} video={candidate.video} />
        </div>
        <div className="order-10 md:hidden">
          <div className="h-0.5 w-full bg-gray-400"></div>
          <Prompts editable={isOwner} prompts={candidate.prompts} />
        </div>
        <div className="order-11 md:hidden">
          <AttachmentsCard
            editable={isOwner}
            attachments={candidate.attachments || []}
          />
        </div>
        {viewMode !== "owner" && (
          <div className="order-12 md:hidden">
            <SimilarCandidates candidates={similarCandidates} />
          </div>
        )}

        {/* Desktop Left Column */}
        <div className="hidden md:order-1 md:flex md:flex-col md:gap-6 lg:order-1">
          <div className="relative -mt-18">
            <PersonalDetails
              firstName={candidate?.userId?.firstName}
              lastName={candidate?.userId?.lastName}
              education={candidate?.educationId?.title}
              languages={languageTitles}
              age={candidate?.age}
              city={candidate?.city}
              postalCode={candidate?.postalCode}
              portfolioLink={candidate?.portfolioLink}
              externalLinks={candidate?.externalLinks}
              editable={isOwner}
              avatar={candidate?.userId?.avatar}
              viewMode={viewMode}
              editable={isOwner}
            />
          </div>
          {isOwner && (
            <ToggleProfileVisibility
              candidateId={objectIdToString(candidate._id)}
              visible={candidate.visible}
            />
          )}
          <Abilities
            editable={isOwner}
            candidateId={objectIdToString(candidate._id)}
            skills={candidate?.skills || []}
            programs={candidate?.programs || []}
            personalCompetences={candidate?.personalCompetences || []}
          />
          {viewMode !== "owner" && (
            <div className="md:block lg:hidden">
              <SimilarCandidates candidates={similarCandidates} />
            </div>
          )}
        </div>

        {/* Desktop Middle Column */}
        <div className="hidden md:order-2 md:flex md:flex-col md:gap-6 lg:order-2">
          <div className="flex flex-col">
            <InternshipPeriod
              start={candidate?.internship?.start}
              end={candidate?.internship?.end}
              fullTime={candidate?.fullTime?.searching}
              partTime={candidate?.partTime?.searching}
              editable={isOwner}
            />
          </div>
          {/* ✅ Edit/Preview Button for md screens */}
          {canShowEditOrPreviewButton && (
            <div className="hidden md:block lg:hidden">
              <Link to={profileLink}>
                <Button>{editButtonText}</Button>
              </Link>
            </div>
          )}
          <IntroductionCard
            editable={isOwner}
            seeking={candidate?.seeking || ""}
            description={candidate?.description || ""}
          />
          <Timeline editable={isOwner} timeline={candidate.timeline || []} />
          <PersonalVideo editable={isOwner} video={candidate.video} />
          <FeaturedProjects
            editable={isOwner}
            projects={candidate.projects || []}
          />
          <div className="h-0.5 w-full bg-gray-400"></div>
          <Prompts editable={isOwner} prompts={candidate.prompts} />
          {/* Tablet-only AttachmentsCard */}
          <div className="md:block lg:hidden">
            <AttachmentsCard
              editable={isOwner}
              attachments={candidate.attachments || []}
            />
          </div>
        </div>

        {/* Desktop Right Column */}
        <div className="order-13 flex flex-col gap-6 md:order-3 lg:order-3">
          {/* ✅ Edit/Preview Button for lg screens */}
          {canShowEditOrPreviewButton && (
            <div className="hidden lg:block">
              <Link to={profileLink}>
                <Button>{editButtonText}</Button>
              </Link>
            </div>
          )}
          <div className="hidden lg:block">
            <AttachmentsCard
              editable={isOwner}
              attachments={candidate.attachments || []}
            />
          </div>
          {viewMode !== "owner" && (
            <div className="hidden lg:block">
              <SimilarCandidates candidates={similarCandidates} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
