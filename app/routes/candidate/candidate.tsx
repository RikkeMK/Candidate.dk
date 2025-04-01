import Abilities from "../../components/candidate-profile/Abilities";
import FeaturedProjects from "../../components/candidate-profile/FeaturedProjects";
import IntroductionCard from "../../components/candidate-profile/IntroductionCard";
import SimilarCandidates from "../../components/candidate-profile/SimilarCandidates";
import AttachmentsCard from "../../components/candidate-profile/AttachmentsCard";
import PersonalVideo from "~/components/candidate-profile/PersonalVideo";
import Prompts from "~/components/candidate-profile/Prompts";
import Timeline from "~/components/candidate-profile/Timeline";
import PersonalDetails from "~/components/candidate-profile/PersonalDetails/PersonalDetails";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import type { Route } from "./+types/candidate"; //why is this not working?
import Candidate from "~/db/models/Candidate";
import { Button } from "~/components/ui/button";
import ToggleProfileVisibility from "~/components/candidate-profile/ToggleProfileVisibility";
import CoverImage from "~/components/candidate-profile/CoverImage";
import type { CandidateType } from "~/types/candidate";

// Test function to get current logged-in user's ID
async function getCurrentUserId(request: Request): Promise<string | null> {
  //  will be replaced with actual auth logic when implemented
  return "67e12e345b818ab4f68cd3d1"; // placeholder user ID for testing
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const candidate = (await Candidate.findById(params.id)
    .populate("educationId")
    .populate("userId")
    .lean()) as CandidateType | null;

  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }
  const currentUserId = await getCurrentUserId(request);
  const isOwner = currentUserId === candidate?._id.toString();

  return { candidate, isOwner };
}

export default function ProfileLayout({ loaderData }: Route.ComponentProps) {
  const { candidate, isOwner } = loaderData;

  const formatDate = (dateString?: Date | string | null): string => {
    if (!dateString) return "";
    return new Date(dateString).toLocaleDateString("en-GB");
  };

  return (
    <>
      <CoverImage src="https://t4.ftcdn.net/jpg/04/61/47/03/360_F_461470323_6TMQSkCCs9XQoTtyer8VCsFypxwRiDGU.jpg" />

      <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr_1fr] gap-6 p-6 mx-40">
        {/* Left column */}
        <div className="flex flex-col gap-6">
          <PersonalDetails
            firstName={candidate?.userId?.firstName}
            lastName={candidate?.userId?.lastName}
            education={candidate?.educationId?.title}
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
          <Timeline />

          <FeaturedProjects />

          <PersonalVideo />

          <div className="w-full h-0.5 bg-gray-400"></div>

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
