"use client";

import type React from "react";

import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Bookmark } from "lucide-react";
import BadgeContainer from "~/components/BadgeContainer";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { CandidateType } from "~/db/models/Candidate";
import { useFetcher } from "react-router";
import { objectIdToString } from "~/lib/objectId";
import { useState } from "react";
import DeleteBookmarkForm from "./DeleteBookmarkForm";

/*===============================================
=         Candidate Card Component            =
===============================================*/

// Update props to expect the raw type and isBookmarked
interface CandidateCardProps {
  candidate: Omit<
    CandidateType,
    "userId" | "educationId" | "skills" | "programs"
  > & {
    userId?: UserType;
    educationId?: EducationType;
    skills?: SkillType[];
    programs?: ProgramType[];
    isBookmarked?: boolean;
  };
  className?: string;
}

export default function CandidateCard({
  candidate,
  className,
}: CandidateCardProps) {
  const fetcher = useFetcher();
  // Initialize bookmark state from props or default to false
  const [isBookmarked, setIsBookmarked] = useState(
    candidate.isBookmarked || false,
  );

  // --- Transform raw data for display ---
  const candidateName = candidate.userId?.firstName;
  const positionTitle = candidate.educationId?.title;

  // Safely compute the date range string
  const dateRangeString =
    candidate.internship &&
    candidate.internship.start &&
    candidate.internship.end
      ? `${new Date(candidate.internship.start).toLocaleDateString()} - ${new Date(candidate.internship.end).toLocaleDateString()}`
      : null; // Or use "Date not specified" if you prefer text

  const skillTitles =
    Array.isArray(candidate.skills) &&
    candidate.skills.map((skill) => skill?.title || "").filter(Boolean);
  const programTitles =
    Array.isArray(candidate.programs) &&
    candidate.programs.map((program) => program?.title || "").filter(Boolean);
  const descriptionText = candidate.description;
  const profileImageUrl = candidate.userId?.avatar;
  const category = positionTitle; // Or derive differently if needed
  // --- End Transformation ---

  // Handle bookmark toggle with optimistic UI update
  const handleBookmarkToggle = (e: React.MouseEvent) => {
    e.preventDefault(); // Prevent navigation if inside a link
    e.stopPropagation(); // Prevent event bubbling

    // Optimistically update UI
    setIsBookmarked(!isBookmarked);

    // Submit the form
    const formData = new FormData();
    formData.append("_action", "toggleSave");
    formData.append("candidateId", objectIdToString(candidate._id));
    fetcher.submit(formData, { method: "post" });
  };

  // Handle bookmark removal from DeleteBookmarkForm
  const handleBookmarkRemoved = () => {
    setIsBookmarked(false);
  };

  return (
    <Card className={`h-[300px] overflow-hidden py-0 ${className}`}>
      {/* Desktop Layout - Uses transformed variables */}
      <div className="hidden h-full sm:flex">
        <div className="relative w-[180px] flex-shrink-0">
          <img
            src={profileImageUrl || "/placeholder-profilepic.jpg"}
            alt={`Profile of ${candidateName}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute right-0 bottom-0 left-0 bg-[#252887] px-2 py-1 text-center text-xs text-white">
            {category}
          </div>
        </div>
        <CardContent className="relative flex flex-1 flex-col overflow-hidden p-4">
          <div
            className="absolute top-4 right-4 z-20"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
            }}
          >
            {isBookmarked ? (
              <DeleteBookmarkForm
                itemId={objectIdToString(candidate._id)}
                location="candidates"
                prev={candidateName || "this candidate"}
                onBookmarkRemoved={handleBookmarkRemoved}
              />
            ) : (
              <button
                type="button"
                onClick={handleBookmarkToggle}
                className="text-gray-400 transition-colors hover:text-blue-600"
                aria-label="Add bookmark"
                disabled={fetcher.state !== "idle"}
              >
                <Bookmark fill="none" />
              </button>
            )}
          </div>

          <div className="mb-3">
            <h3 className="truncate text-lg font-semibold">{candidateName}</h3>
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
        </CardContent>
      </div>

      {/* Mobile Layout - Uses transformed variables */}
      <CardContent className="relative flex h-full flex-col p-4 sm:hidden">
        {/* Update mobile bookmark button */}
        <div
          className="absolute top-4 right-4 z-20"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
          }}
        >
          {isBookmarked ? (
            <DeleteBookmarkForm
              itemId={objectIdToString(candidate._id)}
              location="candidates"
              prev={candidateName || "this candidate"}
              onBookmarkRemoved={handleBookmarkRemoved}
            />
          ) : (
            <button
              type="button"
              onClick={handleBookmarkToggle}
              className="text-gray-400 transition-colors hover:text-blue-600"
              aria-label="Add bookmark"
              disabled={fetcher.state !== "idle"}
            >
              <Bookmark fill="none" />
            </button>
          )}
        </div>

        <div className="mb-3 flex items-start gap-3">
          <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-2 border-[#252887]">
            <img
              src={profileImageUrl || "/placeholder-profilepic.jpg"}
              alt={`Profile of ${candidateName}`}
              className="h-full w-full object-cover"
            />
          </div>
          <div className="overflow-hidden">
            <h3 className="truncate text-lg font-semibold">{candidateName}</h3>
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
          <BadgeContainer items={skillTitles || []} />
        </div>
        <div className="mb-3">
          <h4 className="mb-1.5 text-sm font-medium">Tools & Programs</h4>
          <BadgeContainer items={programTitles || []} />
        </div>
        <p className="mt-auto line-clamp-2 overflow-hidden text-sm text-gray-700">
          {descriptionText || "No description provided."}
        </p>
      </CardContent>
    </Card>
  );
}
