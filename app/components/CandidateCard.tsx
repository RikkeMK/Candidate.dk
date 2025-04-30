import { useState, useEffect } from "react";
import { Link, useFetcher } from "react-router";

import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Bookmark } from "lucide-react";
import BadgeContainer from "~/components/BadgeContainer";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { CandidateType } from "~/db/models/Candidate";
import { objectIdToString } from "~/lib/objectId";
import DeleteBookmarkForm1 from "./DeleteBookmarkForm1";

function formatDate(date: Date): string {
  // Use ISO format YYYY-MM-DD which is consistent between server and client
  return date.toISOString().split("T")[0];
}
/*===============================================
=         Candidate Card Component            =
===============================================*/

// Update props to expect the raw type and isBookmarked
interface CandidateCardProps {
  candidate: Omit<
    CandidateType,
    "userId" | "educationId" | "skills" | "programs"
  > & {
    userId: UserType;
    id: string;
    educationId?: EducationType;
    skills?: SkillType[];
    programs?: ProgramType[];
    isBookmarked?: boolean;
  };
  className?: string;
  isAnonymous?: boolean;
}

export default function CandidateCard({
  candidate,
  className,
  isAnonymous,
}: CandidateCardProps) {
  const fetcher = useFetcher();

  // Initialize the isBookmarked state from props
  const [isBookmarked, setIsBookmarked] = useState(
    candidate.isBookmarked || false,
  );

  // Update isBookmarked state when the fetcher returns data
  useEffect(() => {
    if (fetcher.data && fetcher.state === "idle") {
      // If the response contains isBookmarked, update our local state
      if (fetcher.data.ok !== undefined) {
        setIsBookmarked(fetcher.data.isBookmarked);
      }
    }
  }, [fetcher.data, fetcher.state]);

  // --- Transform raw data for display ---
  const candidateName = isAnonymous ? "Anonymous" : candidate.userId?.firstName;
  const positionTitle = candidate.educationId?.title;

  // Safely compute the date range string
  const dateRangeString =
    candidate.internship &&
    candidate.internship.start &&
    candidate.internship.end
      ? `${formatDate(new Date(candidate.internship.start))} - ${formatDate(new Date(candidate.internship.end))}`
      : null;

  const skillTitles =
    Array.isArray(candidate.skills) &&
    candidate.skills.map((skill) => skill?.title || "").filter(Boolean);
  const programTitles =
    Array.isArray(candidate.programs) &&
    candidate.programs.map((program) => program?.title || "").filter(Boolean);
  const descriptionText = isAnonymous ? null : candidate.description;

  const profileImageUrl = candidate.userId?.avatar;
  const imageSrc = isAnonymous
    ? "/placeholder-profilepic.jpg"
    : profileImageUrl || "/placeholder-profilepic.jpg";

  const category = positionTitle; // Or derive differently if needed
  // --- End Transformation ---

  const candidateId = candidate.id || objectIdToString(candidate._id);

  return (
    <Card className={`h-[300px] overflow-hidden py-0 ${className}`}>
      {/* Desktop Layout - Uses transformed variables */}
      <div className="hidden h-full sm:flex">
        <div className="relative w-[180px] flex-shrink-0">
          <Link to={`/candidates/${candidateId}`} className="block h-full">
            <img
              src={profileImageUrl || "/placeholder-profilepic.jpg"}
              alt={`Profile of ${candidateName}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute right-0 bottom-0 left-0 bg-[#252887] px-2 py-1 text-center text-xs text-white">
              {category}
            </div>
          </Link>
        </div>
        <CardContent className="relative flex flex-1 flex-col overflow-hidden p-4">
          <div className="absolute top-4 right-4 z-20">
            {isBookmarked ? (
              <DeleteBookmarkForm1
                itemId={candidateId || objectIdToString(candidateId)}
                prev={candidate.userId.firstName || "this candidate"}
                onBookmarkRemoved={() => {
                  // Update local state when bookmark is removed
                  setIsBookmarked(false);
                }}
              />
            ) : (
              <fetcher.Form
                method="post"
                action={`/bookmarks/toggle/${candidateId}`} // Remove any .toString() or objectIdToString()
              >
                <button
                  type="submit"
                  className="text-gray-400 transition-colors hover:text-blue-600"
                  aria-label="Add bookmark"
                  disabled={fetcher.state !== "idle"}
                >
                  <Bookmark className="h-5 w-5" fill="none" />
                </button>
              </fetcher.Form>
            )}
          </div>

          <Link
            to={`/candidates/${candidateId}`}
            className="flex flex-1 flex-col"
          >
            <div className="mb-3">
              <h3 className="truncate text-lg font-semibold">
                {candidateName}
              </h3>
              <div className="truncate text-sm text-gray-600">
                {positionTitle}
                <span className="ml-2 text-xs text-gray-500">
                  {dateRangeString}
                </span>
              </div>
            </div>
            <div className="mb-3">
              <h4 className="mb-1.5 text-sm font-medium">Skills</h4>
              <BadgeContainer items={skillTitles || []} />
            </div>
            <div className="mb-3">
              <h4 className="mb-1.5 text-sm font-medium">Tools & Programs</h4>
              <BadgeContainer items={programTitles || []} />
            </div>
            <p className="mt-auto line-clamp-3 overflow-hidden text-sm text-gray-700">
              {descriptionText || "No description provided."}
            </p>
          </Link>
        </CardContent>
      </div>

      {/* Mobile Layout - Uses transformed variables */}
      <CardContent className="relative flex h-full flex-col p-4 sm:hidden">
        {/* Update mobile bookmark button */}
        <div className="absolute top-4 right-4 z-20">
          {isBookmarked ? (
            <DeleteBookmarkForm1
              itemId={candidateId || objectIdToString(candidateId)}
              prev={candidate.userId.firstName || "this candidate"}
            />
          ) : (
            <fetcher.Form
              method="post"
              action={`/bookmarks/toggle/${candidateId}`} // Remove any .toString() or objectIdToString()
            >
              <button
                type="submit"
                className="text-gray-400 transition-colors hover:text-blue-600"
                aria-label="Add bookmark"
                disabled={fetcher.state !== "idle"}
              >
                <Bookmark className="h-5 w-5" fill="none" />
              </button>
            </fetcher.Form>
          )}
        </div>

        <Link
          to={`/candidates/${candidateId}`}
          className="flex flex-1 flex-col"
        >
          <div className="mb-3 flex items-start gap-3">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-2 border-[#252887]">
              <img
                src={profileImageUrl || "/placeholder-profilepic.jpg"}
                alt={`Profile of ${candidateName}`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden">
              <h3 className="truncate text-lg font-semibold">
                {candidateName}
              </h3>
              <div className="mb-1 truncate text-sm text-gray-600">
                {positionTitle}
                <span className="ml-2 text-xs text-gray-500">
                  {dateRangeString}
                </span>
              </div>
              <Badge
                variant="default"
                className="bg-[#252887] px-2 py-1 text-xs text-white"
              >
                {category}
              </Badge>
            </div>
          </div>
          <div className="mb-3">
            <h4 className="mb-1.5 text-sm font-medium">Skills</h4>
            {skillTitles && skillTitles.length > 0 ? (
              <BadgeContainer items={skillTitles} />
            ) : (
              <p className="text-sm text-gray-500 italic">No skills listed.</p>
            )}
          </div>

          <div className="mb-3">
            <h4 className="mb-1.5 text-sm font-medium">Tools & Programs</h4>
            {programTitles && programTitles.length > 0 ? (
              <BadgeContainer items={programTitles} />
            ) : (
              <p className="text-sm text-gray-500 italic">
                No programs listed.
              </p>
            )}
          </div>
          <p className="mt-auto line-clamp-2 overflow-hidden text-sm text-gray-700">
            {descriptionText || "No description provided."}
          </p>
        </Link>
      </CardContent>
    </Card>
  );
}
