import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { Progress } from "./components/progress";
import { Trophy, Award, CheckCircle } from "lucide-react";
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

  // Use the custom hook to calculate profile completeness
  const {
    completionPercentage,
    completedSections,
    totalSections,
    incompleteSections,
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

        {editable && incompleteSections.length > 0 && (
          <div className="mt-4">
            <p className="mb-2 text-sm font-semibold">
              Complete these sections:
            </p>
            <ul className="space-y-1">
              {(showAllIncomplete
                ? incompleteSections
                : incompleteSections.slice(0, 3)
              ).map((section, index) => (
                <li key={index} className="text-sm">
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
          </div>
        )}
      </CardContent>
    </Card>
  );
}
