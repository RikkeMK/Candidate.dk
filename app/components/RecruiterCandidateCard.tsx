"use client";

import { useState } from "react";
import { Link, useFetcher } from "react-router";
import { Bookmark } from "lucide-react";
import { Badge } from "~/components/ui/badge";
import { objectIdToString } from "~/lib/objectId";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import DeleteBookmarkForm from "./DeleteBookmarkForm";
import DeleteBookmarkForm1 from "./DeleteBookmarkForm1";

interface RecruiterCandidateCardProps {
  candidate: {
    _id?: any;
    id: string;
    userId: UserType;
    educationId?: EducationType;
    skills?: SkillType[];
    matchingSkillsCount?: number;
    isBookmarked?: boolean;
  };
  recruiterId: string;
  className?: string;
}

export default function RecruiterCandidateCard({
  candidate,
  recruiterId,
  className = "",
}: RecruiterCandidateCardProps) {
  const fetcher = useFetcher();
  // Initialize bookmark state from props or default to false
  const [isBookmarked, setIsBookmarked] = useState(
    candidate.isBookmarked || false,
  );

  // Handle bookmark toggle with optimistic UI update
  const handleBookmarkToggle = (e: React.MouseEvent) => {
    // e.preventDefault(); // Prevent navigation if inside a link
    // e.stopPropagation(); // Prevent event bubbling

    // Optimistically update UI
    setIsBookmarked(!isBookmarked);

    // Submit the form
    const formData = new FormData();
    formData.append("intent", "toggleBookmark");
    formData.append(
      "candidateId",
      candidate.id || objectIdToString(candidate._id),
    );
    fetcher.submit(formData, { method: "post" });
  };

  // Handle bookmark removal from DeleteBookmarkForm
  const handleBookmarkRemoved = () => {
    setIsBookmarked(false);
  };

  return (
    <div
      className={`flex items-center justify-between rounded-lg bg-gray-50 p-3 hover:bg-gray-100 ${className}`}
    >
      <Link
        to={`/candidates/${candidate.id || objectIdToString(candidate._id)}`}
        className="flex flex-1 items-center gap-3"
      >
        <div className="h-12 w-12 overflow-hidden rounded-full">
          <img
            src={candidate.userId.avatar || "/placeholder-profilepic.jpg"}
            alt={`${candidate.userId.firstName}'s profile`}
            className="h-full w-full object-cover"
          />
        </div>
        <div className="overflow-hidden">
          <h3 className="truncate font-semibold">
            {candidate.userId.firstName} {candidate.userId.lastName}
          </h3>
          <div className="flex items-center gap-2">
            <p className="truncate text-sm text-gray-600">
              {candidate.educationId?.title || "No education listed"}
            </p>
            {candidate.matchingSkillsCount !== undefined && (
              <Badge variant="secondary" className="bg-blue text-xs text-white">
                {candidate.matchingSkillsCount}% Match
              </Badge>
            )}
          </div>
        </div>
      </Link>
      <div
        onClick={(e) => {
          //   e.preventDefault();
          //   e.stopPropagation();
        }}
      >
        {isBookmarked ? (
          <>
            <DeleteBookmarkForm1
              itemId={candidate.id || objectIdToString(candidate._id)}
              prev={candidate.userId.firstName || "this candidate"}
            ></DeleteBookmarkForm1>
            <DeleteBookmarkForm
              itemId={candidate.id || objectIdToString(candidate._id)}
              location={`/recruiter/${recruiterId}`}
              prev={candidate.userId.firstName || "this candidate"}
              onBookmarkRemoved={handleBookmarkRemoved}
            />
          </>
        ) : (
          <button
            onClick={handleBookmarkToggle}
            className="text-gray-400 hover:text-blue-600"
            aria-label="Add bookmark"
            disabled={fetcher.state !== "idle"}
          >
            <Bookmark className="h-5 w-5" fill="none" />
          </button>
        )}
      </div>
    </div>
  );
}
