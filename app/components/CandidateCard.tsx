
import { useFetcher } from "react-router";
import { Link, useNavigate } from "react-router";
import { useEffect } from "react";
import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import BadgeContainer from "~/components/BadgeContainer";
import NewUserBadge from "~/components/NewUserBadge";
import BookmarkButton from "~/components/BookmarkButton";
import { ProfileCompletenessBadge } from "~/components/ProfileCompleteness";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { CandidateType } from "~/db/models/Candidate";
import { objectIdToString } from "~/lib/objectId";

function formatDate(date: Date): string {
  return date.toISOString().split("T")[0];
}

/*===============================================
=         Candidate Card Component            =
===============================================*/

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

  // 🎯 CALCULATE PROFILE COMPLETENESS - Manual calculation to avoid type issues
  const calculateCompleteness = () => {
    const sections = [
      Boolean(candidate.userId?.firstName && candidate.userId?.lastName), // Personal Details
      Boolean(candidate.userId?.avatar), // Profile Picture
      Boolean(candidate.description && candidate.seeking), // Introduction
      Boolean(candidate.skills && candidate.skills.length > 0), // Skills
      Boolean(candidate.programs && candidate.programs.length > 0), // Programs
      Boolean(candidate.timeline && candidate.timeline.length > 0), // Timeline
      Boolean(
        (candidate.internship?.start && candidate.internship?.end) ||
          candidate.fullTime?.searching ||
          candidate.partTime?.searching,
      ), // Employment
      Boolean(candidate.projects && candidate.projects.length > 0), // Projects
      Boolean(candidate.prompts && candidate.prompts.length > 0), // Prompts
      Boolean(candidate.attachments && candidate.attachments.length > 0), // Attachments
    ];

    const completedSections = sections.filter(Boolean).length;
    return Math.round((completedSections / sections.length) * 100);
  };

  const completionPercentage = calculateCompleteness();
  const viewLogFetcher = useFetcher();
  const navigate = useNavigate();
  const candidateId = objectIdToString(candidate._id);

  // view logging click handler for recruiters clicking on candidate cards
  const handleCardClick = (e: React.MouseEvent) => {
    // Prevent default link behavior
    e.preventDefault();

    // Only create a view log for recruiters
    if (role === "recruiter") {
      const formData = new FormData();
      formData.append("candidateId", candidateId);
      formData.append("navigateTo", `/candidates/${candidateId}`);

      // Log the view asynchronously
      viewLogFetcher.submit(formData, {
        method: "post",
        action: "/view-snapshot",
      });
    } else {
      // If not a recruiter, navigate immediately
      navigate(`/candidates/${candidateId}`);
    }
  };

  // handle navigation only after form submission
  useEffect(() => {
    // Check if we're waiting for navigation after a successful submission
    if (viewLogFetcher.state === "idle" && viewLogFetcher.data?.success) {
      // Navigate after the fetcher is done
      navigate(`/candidates/${candidateId}`);
    }
  }, [viewLogFetcher.state, viewLogFetcher.data, navigate, candidateId]);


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


  const category = positionTitle;
  const candidateId = candidate.id || objectIdToString(candidate._id);


  return (
    <Card className={`h-[320px] overflow-hidden py-0 ${className}`}>
      {/* 💻 DESKTOP LAYOUT */}
      <div className="hidden h-full sm:flex">
        <div className="relative w-[180px] flex-shrink-0">
          <div
            onClick={handleCardClick}
            className="block h-full cursor-pointer"
          >
            <img
              src={imageSrc}
              alt={`Profile of ${candidateName}`}
              className="absolute inset-0 h-full w-full object-cover"
            />
            <div className="absolute right-0 bottom-0 left-0 bg-[#252887] px-2 py-1 text-center text-xs text-white">
              {category}
            </div>
          </div>
        </div>

        <CardContent className="relative flex flex-1 flex-col overflow-hidden p-4">
          <div className="absolute top-4 right-4">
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
                {!isAnonymous && role === "recruiter" && (
                  <NewUserBadge createdAt={candidate.userId?.createdAt} />
                )}
                {/* 🎯 PROFILE COMPLETENESS BADGE - Desktop */}
                {role === "recruiter" && !isAnonymous && (
                  <ProfileCompletenessBadge
                    percentage={completionPercentage}
                    hasVideo={Boolean(candidate.video)}
                  />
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

      {/* 📱 MOBILE LAYOUT */}
      <CardContent className="relative flex h-full flex-col p-4 sm:hidden">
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
            <div className="flex-1 overflow-hidden">
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h3 className="truncate text-lg font-semibold">
                  {candidateName}
                </h3>
                {!isAnonymous && role === "recruiter" && (
                  <NewUserBadge createdAt={candidate.userId?.createdAt} />
                )}
                {/* 🎯 PROFILE COMPLETENESS BADGE - Mobile */}
                {role === "recruiter" && !isAnonymous && (
                  <ProfileCompletenessBadge
                    percentage={completionPercentage}
                    hasVideo={Boolean(candidate.video)}
                  />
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
