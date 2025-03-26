import Abilities from "../../components/candidate-profile/Abilities";
import FeaturedProjects from "../../components/candidate-profile/FeaturedProjects";
import IntroductionCard from "../../components/candidate-profile/IntroductionCard";
import SimilarCandidates from "../../components/candidate-profile/SimilarCandidates";
import AttachmentsCard from "../../components/candidate-profile/AttachmentsCard";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import type { Route } from "../+types/candidate"; //why is this not working?
import Candidate from "~/db/models/Candidate";
import { Button } from "~/components/ui/button";
import ToggleProfileVisibility from "~/components/candidate-profile/ToggleProfileVisibility";

// Test function to get current logged-in user's ID
async function getCurrentUserId(request: Request): Promise<string | null> {
  //  will be replaced with actual auth logic when implemented
  return "67e12e345b818ab4f68cd3d1"; // placeholder user ID for testing
}

export async function loader({ params, request }: Route.LoaderArgs) {
  const candidate = await Candidate.findById(params.id);

    console.log("Candidate details:", candidate);

  const currentUserId = await getCurrentUserId(request);
  console.log("currentUserId", currentUserId);
  const isOwner = currentUserId === candidate?._id.toString();
  console.log("isOwner:", isOwner);

  return Response.json({ candidate, isOwner });
}

export default function ProfileLayout({ loaderData }: Route.ComponentProps) {
  const { candidate, isOwner } = loaderData;

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-GB");

  return (
    <div className="grid grid-cols-1 md:grid-cols-[1fr_2fr_1fr] gap-6 p-6 mx-40">
      {/* Left column */}
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>PersonalDetails</CardTitle>
          </CardHeader>
          <CardContent>placeholder content</CardContent>
        </Card>
        <ToggleProfileVisibility/>
        <Abilities />
      </div>

      {/* Middle column */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col">
          <h2 className="text-lg font-bold">
            Searching for an internship for fall 2025
          </h2>
          <span className="text-sm">
            {formatDate(candidate.internship.start)} -{" "}
            {formatDate(candidate.internship.end)}
          </span>
        </div>
        <IntroductionCard
          editable={isOwner}
          seeking={candidate?.seeking}
          description={candidate?.description}
        />

        <Card>
          <CardHeader>
            <CardTitle>Experience timeline</CardTitle>
          </CardHeader>
          <CardContent>Timeline placeholder content</CardContent>
        </Card>

        <FeaturedProjects />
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
  );
}
