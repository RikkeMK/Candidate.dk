import { ArrowRight } from "lucide-react";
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
  if (!Array.isArray(candidates)) {
    return <div>No similar candidates available.</div>;
  }

  return (
    <Card>
      <CardTitle className="ml-6">Similar candidates</CardTitle>
      <CardContent>
        {candidates.map((candidate) => (
          <Link
            to={`/candidates/${objectIdToString(candidate._id)}`}
            key={objectIdToString(candidate._id)}
          >
            <div className="mb-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10 border-2">
                  <AvatarImage
                    className="object-cover object-center"
                    src={
                      candidate.userId.avatar ||
                      "https://via.placeholder.com/40"
                    }
                  />
                  <AvatarFallback className="text-xs">
                    {candidate.userId.firstName}
                  </AvatarFallback>
                </Avatar>
                <h2 className="text-xs font-bold">
                  {`${candidate.userId.firstName} ${candidate.userId.lastName}`}
                </h2>
              </div>
              <ArrowRight className="text-primary flex-shrink-0 text-xs font-bold dark:text-white" />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
