import { memo } from "react";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "~/components/ui/tooltip";
import { isUserRecentlyJoined } from "~/utils/userUtils";

interface NewUserBadgeProps {
  createdAt?: Date | string;
  className?: string;
}

/**
 * An accessible badge component that shows the NEW logo for users
 * who registered within the last 7 days
 */
const NewUserBadge: React.FC<NewUserBadgeProps> = ({
  createdAt,
  className = "",
}) => {
  // Don't render anything if createdAt is not provided
  if (!createdAt) return null;

  // Use the helper function to determine if user is new
  const isNew = isUserRecentlyJoined(createdAt);

  // Don't render anything if the user is not new
  if (!isNew) return null;

  return (
    <div className={`relative inline-flex ${className}`}>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <div
              role="img"
              aria-label="New user badge"
              tabIndex={0}
              className="cursor-help rounded-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
            >
              {/* Your custom NEW svg logo */}
              <img
                src="/logos/new-user-badge.svg"
                alt="NEW"
                className="h-8 w-8"
              />
            </div>
          </TooltipTrigger>
          <TooltipContent
            side="bottom"
            align="start"
            className="w-48 border bg-white p-2 text-xs text-gray-600 shadow-lg"
          >
            <p className="font-medium text-gray-800">New Candidate</p>
            <p className="mt-1 text-gray-600">
              This candidate joined within the last 7 days.
            </p>
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
    </div>
  );
};

export default memo(NewUserBadge);
