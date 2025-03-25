import Abilities from "../../components/candidate-profile/Abilities";
import FeaturedProjects from "../../components/candidate-profile/FeaturedProjects";
import IntroductionCard from "../../components/candidate-profile/IntroductionCard";
import SimilarCandidates from "../../components/candidate-profile/SimilarCandidates";
import AttachmentsCard from "../../components/candidate-profile/AttachmentsCard";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import type { Route } from "../+types/candidate";
import Candidate from "~/db/models/Candidate";
import { Button } from "~/components/ui/button";

export async function loader({ params }: Route.LoaderArgs) {
  const candidate = await Candidate.findById(params.id);

  console.log("here is the candidate:", candidate);
  return Response.json({ candidate });
}

export default function ProfileLayout({ loaderData }: Route.ComponentProps) {
  const { candidate } = loaderData;

  const formatDate = (dateString: string) =>
    new Date(dateString).toLocaleDateString("en-GB");

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 p-6 ">
      {/* Left column */}
      <div className="flex flex-col gap-6">
        <Card>
          <CardHeader>
            <CardTitle>PersonalDetails</CardTitle>
          </CardHeader>
          <CardContent>placeholder content</CardContent>
        </Card>
        <Abilities />
      </div>

      {/* Middle column */}
      <div className="flex flex-col gap-6">
        <div className="flex flex-col">
          <h2 className="text-lg font-bold">
            Searching for an internship for fall 2025
          </h2>
          <span className="text-sm text-muted-foreground">
            {formatDate(candidate.internship.start)} -{" "}
            {formatDate(candidate.internship.end)}
          </span>
        </div>
        <IntroductionCard />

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
