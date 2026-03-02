import { ArrowRight } from "lucide-react";
import { Link } from "react-router";
import { Avatar, AvatarImage, AvatarFallback } from "~/components/ui/avatar";
import { Card, CardContent, CardTitle } from "~/components/ui/card";
import type { CandidateType } from "~/db/models/Candidate";
import { objectIdToString } from "~/lib/objectId";
import type { PopulatedCandidateType } from "./CandidateProfile";

export default function SimilarCandidates({
  candidates,
}: {
  candidates: Pick<PopulatedCandidateType, "_id" | "userId" | "educationId">[];
}) {
  if (candidates.length === 0) {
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
            <div className="group mb-4 flex items-center justify-between">
              <div className="flex items-center gap-4">
                <Avatar className="h-10 w-10 border-2">
                  <AvatarImage
                    className="object-cover object-center"
                    src={
                      candidate.userId?.avatar ??
                      "https://via.placeholder.com/40"
                    }
                  />
                  <AvatarFallback className="text-xs">
                    {`${candidate.userId?.firstName?.[0]}${candidate.userId?.lastName?.[0]}`}
                  </AvatarFallback>
                </Avatar>
                <div className="flex flex-col gap-1">
                  <h2 className="text-xs font-bold">
                    {`${candidate.userId?.firstName} ${candidate.userId?.lastName}`}
                  </h2>
                  <p className="text-xs text-gray-500">
                    {candidate.educationId?.title || "Education not available"}
                  </p>
                </div>
              </div>
              <ArrowRight className="flex-shrink-0 text-xs font-bold transition duration-300 group-hover:translate-x-1 dark:text-white" />
            </div>
          </Link>
        ))}
      </CardContent>
    </Card>
  );
}
