import { MoveRight } from "lucide-react";
import { Link } from "react-router";
import { Avatar, AvatarImage, AvatarFallback } from "~/components/ui/avatar";
import { Card, CardContent, CardTitle } from "~/components/ui/card";
import type { CandidateType } from "~/db/models/Candidate";
import { objectIdToString } from "~/lib/objectId";

export default function SimilarCandidates({
  candidates,
}: {
  candidates: CandidateType[];
}) {
  console.log(candidates);

  if (!Array.isArray(candidates)) {
    return <div>No similar candidates available.</div>;
  }

  return (
    <Card>
      <CardTitle className="ml-6">Similar candidates</CardTitle>
      <CardContent>
        {candidates.map((candidate) => (
          <Link to={`#`} key={objectIdToString(candidate._id)}>
            <div className="mb-4 flex justify-between">
              <div className="flex">
                <div className="mr-4 h-10 w-10">
                  <Avatar>
                    <AvatarImage
                      src={
                        candidate.userId.avatar ||
                        "https://via.placeholder.com/40"
                      }
                    />
                    <AvatarFallback>
                      {candidate.userId.firstName}
                    </AvatarFallback>
                  </Avatar>
                </div>
                <div>
                  <h2 className="text-sm font-bold">
                    {candidate.userId.firstName}
                  </h2>
                  <span className="text-xs opacity-80">
                    {candidate.skills.map((skill) => skill.name).join(", ")}
                  </span>
                </div>
              </div>
              <div className="flex items-center justify-center">
                <MoveRight className="text-primary text-2xl font-bold dark:text-white" />
              </div>
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
