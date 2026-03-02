import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "./components/progress";
import {
  Trophy,
  Award,
  CheckCircle,
  Check,
  Star,
  ChevronDown,
  ChevronUp,
} from "lucide-react";
import { Link } from "react-router";
import type { PopulatedCandidateType } from "../CandidateProfile";
import { useProfileCompleteness } from "~/utils/useProfileCompleteness";

interface ProfileCompletenessProps {
  editable?: boolean;
  candidate?: PopulatedCandidateType;
}

export default function Gamification({
  editable = false,
  candidate,
}: ProfileCompletenessProps) {
  const [showAllIncomplete, setShowAllIncomplete] = useState(false);
  const [showAllComplete, setShowAllComplete] = useState(false);
  const [showCompletedSections, setShowCompletedSections] = useState(false);
  const [isExpanded, setIsExpanded] = useState(false);

  // Use the custom hook to calculate profile completeness
  const {
    completionPercentage,
    completedSections,
    totalSections,
    incompleteSections,
    completedSectionsList,
    hasPersonalVideo,
  } = useProfileCompleteness(candidate);

  // Ensure completedSectionsList is an array
  const safeCompletedSections = completedSectionsList || [];

  // Check if the profile is 100%
  const isProfileComplete = completionPercentage >= 100;

  const getStatusIcon = () => {
    if (completionPercentage >= 100) {
      return <Trophy className="h-8 w-8 text-yellow-500" />;
    } else if (completionPercentage >= 50) {
      return <Award className="text-blue h-8 w-8" />;
    } else {
      return <CheckCircle className="h-8 w-8 text-gray-400" />;
    }
  };

  const getStatusText = () => {
    if (completionPercentage >= 100) {
      return "Complete Profile! 🎉";
    } else if (completionPercentage >= 75) {
      return "Almost there!";
    } else if (completionPercentage >= 50) {
      return "Good progress!";
    } else if (completionPercentage >= 25) {
      return "Keep going!";
    } else {
      return "Let's get started!";
    }
  };

  if (isProfileComplete && hasPersonalVideo) {
    return (
      <Card className="border-green-500 bg-gradient-to-r from-green-50 to-emerald-50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            🎉 Your profile is completed!
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <p className="text-xs text-green-700">
                All set to impress employers!
              </p>
            </div>
            <div className="flex space-x-2">
              <img
                src="/badges/completed-profile-badge.svg"
                alt="Complete Profile Badge"
                className="h-8 w-8"
              />
              <img
                src="/badges/video-badge.svg"
                alt="Video Badge"
                className="h-8 w-8"
              />
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-blue bg-white">
      <CardHeader
        className="group flex cursor-pointer flex-row items-center justify-between"
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div className="flex flex-1 items-center space-x-3">
          <CardTitle className="flex items-center gap-2">
            Improve your profile
          </CardTitle>
          <div className="flex items-center">{getStatusIcon()}</div>

          <div className="mx-4 flex-1">
            <Progress value={completionPercentage} className="h-2" />
          </div>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm font-medium">{completionPercentage}%</span>

          <span className="text-xs text-gray-500 group-hover:text-gray-700">
            {isExpanded ? "Click to collapse" : "Click to expand"}
          </span>

          <div className="rounded-full bg-blue-50 p-1 transition-all duration-200 group-hover:bg-blue-100">
            {isExpanded ? (
              <ChevronUp className="text-blue h-5 w-5 transition-transform duration-200" />
            ) : (
              <ChevronDown className="text-blue h-5 w-5 transition-transform duration-200 group-hover:scale-110" />
            )}
          </div>
        </div>
      </CardHeader>

      {isExpanded && (
        <CardContent>
          <div className="mt-2 mb-2">
            <div className="mb-1 flex justify-between">
              <span className="text-sm font-medium">{getStatusText()}</span>
              <span className="text-sm font-medium">
                {completionPercentage}%
              </span>
            </div>
          </div>
          <p className="text-muted-foreground text-sm">
            {completedSections}/{totalSections} sections complete
          </p>

          {/* Complete Profile Badge Section */}
          <div className="mt-4 border-t pt-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center">
                <Trophy className="mr-2 h-4 w-4 text-yellow-500" />
                <span className="text-sm font-medium">Profile Badge</span>
              </div>
              {isProfileComplete && (
                <div className="flex items-center">
                  <span className="mr-1 text-xs text-green-800">
                    Profile Badge Unlocked
                  </span>
                  <img
                    src="/badges/completed-profile-badge.svg"
                    alt="Complete Profile Badge"
                    className="h-6 w-6"
                  />
                </div>
              )}
            </div>

            <div>
              {!isProfileComplete && editable && (
                <div className="mt-1 flex items-center p-2 text-xs text-green-600">
                  Complete all sections to earn this badge →
                  <img
                    src="/badges/completed-profile-badge.svg"
                    alt="Complete Profile Badge"
                    className="h-6 w-6"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Separate Personal Video Feature - show regardless of completion percentage */}
          <div className="mt-4 border-t pt-3">
            <div className="mb-2 flex items-center justify-between">
              <div className="flex items-center">
                <Star className="mr-2 h-4 w-4 text-purple-500" />
                <span className="text-sm font-medium">Video Badge</span>
              </div>
              {hasPersonalVideo && (
                <div className="flex items-center">
                  <span className="mr-1 text-xs text-green-800">
                    Video Badge Unlocked
                  </span>
                  <img
                    src="/badges/video-badge.svg"
                    alt="Video Badge"
                    className="h-6 w-6"
                  />
                </div>
              )}
            </div>

            <div>
              {!hasPersonalVideo && editable && (
                <Link
                  to="/my-profile/edit-video"
                  preventScrollReset
                  className="mt-1 flex items-center p-2 text-xs text-purple-600 hover:underline"
                >
                  Add a video to earn this badge →
                  <img
                    src="/badges/video-badge.svg"
                    alt="Video Badge"
                    className="h-6 w-6"
                  />
                </Link>
              )}
            </div>
          </div>

          {editable && (
            <div className="mt-4">
              <div className="flex items-center justify-between">
                <p className="mb-2 text-sm font-semibold">
                  {incompleteSections.length > 0
                    ? "Complete these sections:"
                    : "All sections completed! 🎉"}
                </p>
                {safeCompletedSections.length > 0 && (
                  <button
                    onClick={() =>
                      setShowCompletedSections(!showCompletedSections)
                    }
                    className="text-blue cursor-pointer text-xs hover:underline"
                  >
                    {showCompletedSections
                      ? "Hide completed"
                      : "Show completed"}
                  </button>
                )}
              </div>

              {/* Incomplete sections */}
              {incompleteSections.length > 0 && (
                <ul className="space-y-1">
                  {(showAllIncomplete
                    ? incompleteSections
                    : incompleteSections.slice(0, 3)
                  ).map((section) => (
                    <li key={section.editPath} className="text-sm">
                      <Link
                        to={section.editPath}
                        preventScrollReset
                        className="text-blue flex items-center hover:underline"
                      >
                        <CheckCircle className="mr-1.5 h-3.5 w-3.5 text-gray-400" />
                        {section.name}
                      </Link>
                    </li>
                  ))}

                  {incompleteSections.length > 3 && (
                    <li
                      className="mt-1 cursor-pointer text-sm text-gray-500 hover:text-gray-700"
                      onClick={() => setShowAllIncomplete(!showAllIncomplete)}
                    >
                      {showAllIncomplete
                        ? "Show less"
                        : `And ${incompleteSections.length - 3} more...`}
                    </li>
                  )}
                </ul>
              )}

              {/* Completed sections */}
              {showCompletedSections && safeCompletedSections.length > 0 && (
                <>
                  <p className="mt-4 mb-2 text-sm font-semibold">
                    Completed sections:
                  </p>
                  <ul className="space-y-1">
                    {(showAllComplete
                      ? safeCompletedSections
                      : safeCompletedSections.slice(0, 3)
                    ).map((section, index) => (
                      <li key={`complete-${index}`} className="text-sm">
                        <Link
                          to={section.editPath}
                          preventScrollReset
                          className="flex items-center text-green-600 hover:underline"
                        >
                          <Check className="mr-1.5 h-3.5 w-3.5 text-green-600" />
                          {section.name}
                        </Link>
                      </li>
                    ))}

                    {safeCompletedSections.length > 3 && (
                      <li
                        className="mt-1 cursor-pointer text-sm text-gray-500 hover:text-gray-700"
                        onClick={() => setShowAllComplete(!showAllComplete)}
                      >
                        {showAllComplete
                          ? "Show less"
                          : `And ${safeCompletedSections.length - 3} more...`}
                      </li>
                    )}
                  </ul>
                </>
              )}
            </div>
          )}
        </CardContent>
      )}
    </Card>
  );
}
