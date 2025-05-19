import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "./components/progress";
import { Trophy, Award, CheckCircle, Check } from "lucide-react";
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

  // Use the custom hook to calculate profile completeness
  const {
    completionPercentage,
    completedSections,
    totalSections,
    incompleteSections,
    completedSectionsList,
  } = useProfileCompleteness(candidate);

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

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Profile Completeness</CardTitle>
        <div className="flex items-center">{getStatusIcon()}</div>
      </CardHeader>
      <CardContent>
        <div className="mt-2 mb-2">
          <div className="mb-1 flex justify-between">
            <span className="text-sm font-medium">{getStatusText()}</span>
            <span className="text-sm font-medium">{completionPercentage}%</span>
          </div>
          <Progress value={completionPercentage} className="h-2" />
        </div>
        <p className="text-muted-foreground text-sm">
          {completedSections}/{totalSections} sections complete
        </p>

        {editable && (
          <div className="mt-4">
            <div className="flex items-center justify-between">
              <p className="mb-2 text-sm font-semibold">
                {incompleteSections.length > 0
                  ? "Complete these sections:"
                  : "All sections completed! 🎉"}
              </p>
              {completedSectionsList.length > 0 && (
                <button
                  onClick={() =>
                    setShowCompletedSections(!showCompletedSections)
                  }
                  className="text-blue text-xs hover:underline"
                >
                  {showCompletedSections ? "Hide completed" : "Show completed"}
                </button>
              )}
            </div>

            {/* Incomplete sections */}
            {incompleteSections.length > 0 && (
              <ul className="space-y-1">
                {(showAllIncomplete
                  ? incompleteSections
                  : incompleteSections.slice(0, 3)
                ).map((section, index) => (
                  <li key={`incomplete-${index}`} className="text-sm">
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
            {showCompletedSections && completedSectionsList.length > 0 && (
              <>
                <p className="mt-4 mb-2 text-sm font-semibold text-green-600">
                  Completed sections:
                </p>
                <ul className="space-y-1">
                  {(showAllComplete
                    ? completedSectionsList
                    : completedSectionsList.slice(0, 3)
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

                  {completedSectionsList.length > 3 && (
                    <li
                      className="mt-1 cursor-pointer text-sm text-gray-500 hover:text-gray-700"
                      onClick={() => setShowAllComplete(!showAllComplete)}
                    >
                      {showAllComplete
                        ? "Show less"
                        : `And ${completedSectionsList.length - 3} more...`}
                    </li>
                  )}
                </ul>
              </>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
