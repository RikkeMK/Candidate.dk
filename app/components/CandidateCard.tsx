import { Link } from "react-router";

import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import BadgeContainer from "~/components/BadgeContainer";
import NewUserBadge from "~/components/NewUserBadge";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { CandidateType } from "~/db/models/Candidate";
import { objectIdToString } from "~/lib/objectId";
import BookmarkButton from "~/components/BookmarkButton";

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
  role?: string;
}

export default function CandidateCard({
  candidate,
  className,
  isAnonymous,
  role,
}: CandidateCardProps) {
  // --- Transform raw data for display ---
  const candidateName = isAnonymous ? "Anonymous" : candidate.userId?.firstName;
  const positionTitle = candidate.educationId?.title;

  // Safely compute the date range string
  const dateRangeString =
    candidate.internship &&
    candidate.internship.start &&
    candidate.internship.end
      ? `${formatDate(new Date(candidate.internship.start))} - ${formatDate(
          new Date(candidate.internship.end),
        )}`
      : null;

  const employmentTypes = [];
  if (candidate.internship?.searching) employmentTypes.push("Internship");
  if (candidate.partTime?.searching) employmentTypes.push("Part-time");
  if (candidate.fullTime?.searching) employmentTypes.push("Full-time");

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
              src={imageSrc}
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
            {role === "recruiter" && (
              <BookmarkButton
                candidateId={candidateId}
                isBookmarked={!!candidate.isBookmarked}
                candidateName={candidate.userId?.firstName || "this candidate"}
              />
            )}
          </div>

          <Link
            to={`/candidates/${candidateId}`}
            className="flex flex-1 flex-col"
          >
            <div className="mb-3">
              <div className="flex items-center gap-2">
                <h3 className="truncate text-lg font-semibold">
                  {candidateName}
                </h3>
                {/* Add the NewUserBadge here for desktop view */}
                {!isAnonymous && role === "recruiter" && (
                  <NewUserBadge createdAt={candidate.userId?.createdAt} />
                )}
              </div>
              <div className="text-sm text-gray-600">
                {employmentTypes.length > 0 && (
                  <div className="mb-2">
                    {candidate.internship?.searching ? (
                      <>
                        <div className="flex items-center gap-1">
                          <span className="text-blue font-medium">
                            Internship
                          </span>
                          <span>{dateRangeString}</span>
                        </div>
                        {employmentTypes.length > 1 && (
                          <div>
                            <span className="text-blue font-medium">
                              {employmentTypes
                                .filter((type) => type !== "Internship")
                                .join(" / ")}
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-blue font-medium">
                        {employmentTypes.join(" / ")}
                      </span>
                    )}
                  </div>
                )}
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
          {role === "recruiter" && (
            <BookmarkButton
              candidateId={candidateId}
              isBookmarked={!!candidate.isBookmarked}
              candidateName={candidate.userId?.firstName || "this candidate"}
            />
          )}
        </div>

        <Link
          to={`/candidates/${candidateId}`}
          className="flex flex-1 flex-col"
        >
          <div className="mb-3 flex items-start gap-3">
            <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-2 border-[#252887]">
              <img
                src={imageSrc}
                alt={`Profile of ${candidateName}`}
                className="h-full w-full object-cover"
              />
            </div>
            <div className="overflow-hidden">
              <div className="mb-2 flex flex-wrap gap-2">
                <h3 className="truncate text-lg font-semibold">
                  {candidateName}
                </h3>
                {/* Add the NewUserBadge here for mobile view */}
                {!isAnonymous && role === "recruiter" && (
                  <NewUserBadge createdAt={candidate.userId?.createdAt} />
                )}
                <Badge
                  variant="default"
                  className="bg-[#252887] px-2 py-1 text-xs text-white"
                >
                  {category}
                </Badge>
              </div>
              <div className="mb-1 truncate text-sm text-gray-600">
                {employmentTypes.length > 0 && (
                  <div className="mb-2">
                    {candidate.internship?.searching ? (
                      <>
                        <div className="flex items-center gap-1">
                          <span className="text-blue font-medium">
                            Internship
                          </span>
                          <span>{dateRangeString}</span>
                        </div>
                        {employmentTypes.length > 1 && (
                          <div>
                            <span className="text-blue font-medium">
                              {employmentTypes
                                .filter((type) => type !== "Internship")
                                .join(" / ")}
                            </span>
                          </div>
                        )}
                      </>
                    ) : (
                      <span className="text-blue font-medium">
                        {employmentTypes.join(" / ")}
                      </span>
                    )}
                  </div>
                )}
              </div>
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
