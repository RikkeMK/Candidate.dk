import CoverImage from "~/components/candidate-profile/CoverImage";
import PersonalDetails from "~/components/candidate-profile/PersonalDetails/PersonalDetails";
import PersonalVideo from "~/components/candidate-profile/PersonalVideo";
import Prompts from "~/components/candidate-profile/Prompts";
import Timeline from "~/components/candidate-profile/Timeline";
import ToggleProfileVisibility from "~/components/candidate-profile/ToggleProfileVisibility";
import { Button } from "~/components/ui/button";
import type { EducationType } from "~/db/models/Education";
import type { UserType } from "~/db/models/User";
import Abilities from "~/components/candidate-profile/Abilities";
import AttachmentsCard from "~/components/candidate-profile/AttachmentsCard";
import FeaturedProjects from "~/components/candidate-profile/FeaturedProjects";
import IntroductionCard from "~/components/candidate-profile/IntroductionCard";
import SimilarCandidates from "~/components/candidate-profile/SimilarCandidates";
import type { Route } from "./+types/candidate";
import Candidate from "~/db/models/Candidate";
import type { CandidateType } from "~/types/candidate";
import CandidateProfile, {
  type ViewMode,
} from "~/components/candidate-profile/CandidateProfile";
import { getUserFromSession } from "~/services/auth.server";
import { redirect } from "react-router";

export async function loader({ params, request }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }
  const candidate = await Candidate.findById(params.id)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ userId: UserType }>("userId")
    .lean();

  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  // Check if the current user owns this profile
  // Compare current user ID with the userId reference on the candidate profile
  const isOwner =
    currentUser._id === (candidate.userId as any)?._id?.toString();
  const viewMode: ViewMode = isOwner ? "owner" : "public";

  return { candidate, viewMode };
}

export default function ProfileLayout({ loaderData }: Route.ComponentProps) {
  const { candidate, viewMode } = loaderData;

  const formatDate = (date: Date) => new Date(date).toLocaleDateString("en-GB");

  // Use a type assertion to fix the ObjectId type mismatch
  return (
    <>
      <CandidateProfile
        candidate={candidate as unknown as CandidateType}
        viewMode={viewMode}
      />

      <CoverImage src="https://t4.ftcdn.net/jpg/04/61/47/03/360_F_461470323_6TMQSkCCs9XQoTtyer8VCsFypxwRiDGU.jpg" />

      <div className="mx-40 grid grid-cols-1 gap-6 p-6 md:grid-cols-[1fr_2fr_1fr]">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          <PersonalDetails
            firstName={candidate.userId.firstName}
            lastName={candidate.userId.lastName}
            education={candidate.educationId.title}
          />

          <ToggleProfileVisibility />
          <Abilities />
        </div>

        {/* Middle column */}
        <div className="flex flex-col gap-6">
          <div className="flex flex-col">
            <h2 className="text-lg font-bold">
              Searching for an internship for fall 2025
            </h2>
            {candidate?.internship?.start && candidate?.internship?.end && (
              <span className="text-sm">
                {formatDate(candidate.internship.start)} -{" "}
                {formatDate(candidate.internship.end)}
              </span>
            )}
          </div>
          <IntroductionCard
            editable={viewMode === "owner"}
            seeking={candidate.seeking || ""}
            description={candidate.description || ""}
          />
          <Timeline />

          <FeaturedProjects />

          <PersonalVideo />

          <div className="h-0.5 w-full bg-gray-400"></div>

          <Prompts />
        </div>

        {/* Right column */}
        <div className="flex flex-col gap-6">
          <div className="flex gap-2">
            <Button>Contact me</Button>
            <Button>Edit profile</Button>
          </div>

          <AttachmentsCard />

          <SimilarCandidates />
        </div>
      </div>
    </>
  );
}
