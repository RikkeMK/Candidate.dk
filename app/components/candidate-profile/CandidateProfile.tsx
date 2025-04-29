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
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import { Link, useLocation } from "react-router";

export type ViewMode = "public" | "owner";

export type PopulatedCandidateType = Omit<
  CandidateType,
  "userId" | "educationId" | "skills" | "programs" | "personalCompetences"
> & {
  userId?: UserType;
  educationId?: EducationType;
  skills?: SkillType[];
  programs?: ProgramType[];
  personalCompetences?: PersonalCompetenceType[];
};

interface CandidateProfileProps {
  candidate: PopulatedCandidateType;
  viewMode: ViewMode;
  similarCandidates: Pick<
    PopulatedCandidateType,
    "_id" | "userId" | "educationId"
  >[];
  currentUser;
}

export default function CandidateProfile({
  candidate,
  viewMode,
  similarCandidates,
  currentUser,
}: CandidateProfileProps) {
  const isOwner =
    viewMode === "owner" ||
    (currentUser &&
      objectIdToString(candidate.userId?._id) ===
        objectIdToString(currentUser._id));

  const location = useLocation();
  const isMyProfilePage = location.pathname === "/my-profile";

  const formatDate = (dateString?: Date | string | null): string => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-GB");
  };

  return (
    <>
      <div className="relative">
        <CoverImage src="https://t4.ftcdn.net/jpg/04/61/47/03/360_F_461470323_6TMQSkCCs9XQoTtyer8VCsFypxwRiDGU.jpg" />
      </div>

      <div className="grid grid-cols-1 gap-6 p-4 md:mx-8 md:grid-cols-[1fr_1.5fr] lg:mx-40 lg:grid-cols-[1fr_2fr_1fr]">
        {/* Mobile: PersonalDetails */}
        <div className="order-1 -mt-20 md:hidden">
          <PersonalDetails
            firstName={candidate?.userId?.firstName}
            lastName={candidate?.userId?.lastName}
            education={candidate?.educationId?.title}
          />
        </div>

        {/* Mobile: ToggleProfileVisibility */}
        <div className="order-2 md:hidden">
          {isOwner && <ToggleProfileVisibility />}
        </div>

        {/* Mobile: Internship Search */}
        <div className="order-3 md:hidden">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold">
              Searching for an internship for fall 2025
            </h2>
            <span className="text-sm">
              {formatDate(candidate?.internship?.start)} -{" "}
              {formatDate(candidate?.internship?.end)}
            </span>
          </div>
        </div>

        {/* Mobile: Edit Button */}
        <div className="order-4 md:hidden">
          {isOwner &&
            (isMyProfilePage ? (
              <Link to={`/candidates/${objectIdToString(candidate._id)}`}>
                <Button>Preview profile</Button>
              </Link>
            ) : (
              <Link to="/my-profile">
                <Button>Edit profile</Button>
              </Link>
            ))}
        </div>

        {/* Mobile: Introduction */}
        <div className="order-5 md:hidden">
          <IntroductionCard
            editable={isOwner}
            seeking={candidate?.seeking || ""}
            description={candidate?.description || ""}
          />
        </div>

        {/* Mobile: Abilities */}
        <div className="order-6 md:hidden">
          <Abilities
            editable={isOwner}
            candidateId={objectIdToString(candidate._id)}
            skills={candidate?.skills || []}
            programs={candidate?.programs || []}
            personalCompetences={candidate?.personalCompetences || []}
          />
        </div>

        {/* Mobile: Featured Projects */}
        <div className="order-9 md:hidden">
          <PersonalVideo editable={isOwner} video={candidate.video} />
        </div>

        {/* Mobile: Timeline */}
        <div className="order-8 md:hidden">
          <Timeline editable={isOwner} timeline={candidate.timeline || []} />
        </div>

        {/* Mobile: Personal Video */}
        <div className="order-9 md:hidden">
          <PersonalVideo editable={isOwner} />
        </div>

        {/* Mobile: Prompts */}
        <div className="order-10 md:hidden">
          <div className="h-0.5 w-full bg-gray-400"></div>
          <Prompts editable={isOwner} />
        </div>

        {/* Mobile: Attachments */}
        <div className="order-11 md:hidden">
          <AttachmentsCard
            editable={isOwner}
            attachments={candidate.attachments || []}
          />
        </div>

        {/* Mobile: Similar Candidates */}
        {!isMyProfilePage && (
          <div className="order-12 md:hidden">
            <SimilarCandidates candidates={similarCandidates} />
          </div>
        )}

        {/* Left column (desktop/tablet) */}
        <div className="hidden md:order-1 md:flex md:flex-col md:gap-6 lg:order-1">
          <div className="relative -mt-18">
            <PersonalDetails
              firstName={candidate?.userId?.firstName}
              lastName={candidate?.userId?.lastName}
              education={candidate?.educationId?.title}
            />
          </div>
          {isOwner && <ToggleProfileVisibility />}
          <Abilities
            editable={isOwner}
            candidateId={objectIdToString(candidate._id)}
            skills={candidate?.skills || []}
            programs={candidate?.programs || []}
            personalCompetences={candidate?.personalCompetences || []}
          />
          {/* Tablet-only SimilarCandidates */}
          {!isMyProfilePage && (
            <div className="md:block lg:hidden">
              <SimilarCandidates />
            </div>
          )}
        </div>

        {/* Middle column (desktop/tablet) */}
        <div className="hidden md:order-2 md:flex md:flex-col md:gap-6 lg:order-2">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold">
              Searching for an internship for fall 2025
            </h2>
            <span className="text-sm">
              {formatDate(candidate?.internship?.start)} -{" "}
              {formatDate(candidate?.internship?.end)}
            </span>
          </div>
          <div className="hidden md:block lg:hidden">
            {isOwner &&
              (isMyProfilePage ? (
                <Link to={`/candidates/${objectIdToString(candidate._id)}`}>
                  <Button>Preview profile</Button>
                </Link>
              ) : (
                <Link to="/my-profile">
                  <Button>Edit profile</Button>
                </Link>
              ))}
          </div>
          <IntroductionCard
            editable={isOwner}
            seeking={candidate?.seeking || ""}
            description={candidate?.description || ""}
          />
          <PersonalVideo editable={isOwner} video={candidate.video} />{" "}
          <FeaturedProjects
            editable={isOwner}
            projects={candidate.projects || []}
          />
          <PersonalVideo editable={isOwner} />
          <div className="h-0.5 w-full bg-gray-400"></div>
          <Prompts editable={isOwner} />
          {/* Tablet-only AttachmentsCard */}
          <div className="md:block lg:hidden">
            <AttachmentsCard
              editable={isOwner}
              attachments={candidate.attachments || []}
            />
          </div>
        </div>

        {/* Right column */}
        <div className="order-13 flex flex-col gap-6 md:order-3 lg:order-3">
          <div className="hidden lg:block">
            {isOwner &&
              (isMyProfilePage ? (
                <Link to={`/candidates/${objectIdToString(candidate._id)}`}>
                  <Button>Preview profile</Button>
                </Link>
              ) : (
                <Link to="/my-profile">
                  <Button>Edit profile</Button>
                </Link>
              ))}
          </div>
          <div className="hidden lg:block">
            <AttachmentsCard
              editable={isOwner}
              attachments={candidate.attachments || []}
            />
          </div>
          {!isMyProfilePage && (
            <div className="hidden lg:block">
              <SimilarCandidates candidates={similarCandidates} />
            </div>
          )}
        </div>
      </div>
    </>
  );
}
