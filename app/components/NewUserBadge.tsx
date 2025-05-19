import { memo } from "react";
import { isUserRecentlyJoined } from "~/db/models/User";

interface NewUserBadgeProps {
  createdAt?: Date | string;
  className?: string;
}

/**
 * A badge component that shows the NEW logo for users who registered within the last 7 days
 * Only displayed for candidates to help recruiters identify new profiles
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
    <div className={`group relative inline-flex ${className}`}>
      {/* Use your logo folder to store the SVG */}
      <img
        src="/logos/new-user-badge.svg"
        alt="NEW"
        className="h-10 w-10 cursor-help"
      />

      {/* Tooltip that appears on hover */}
      <div className="absolute top-full left-0 z-50 mt-2 w-48 scale-0 rounded bg-white p-2 text-xs shadow-lg transition-all group-hover:scale-100">
        <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 bg-white"></div>
        <p className="font-medium text-gray-800">New Candidate</p>
        <p className="mt-1 text-gray-600">
          This candidate joined within the last 7 days.
        </p>
      </div>
    </div>
  );
};

export default memo(NewUserBadge);
