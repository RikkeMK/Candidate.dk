import { memo, useState, useRef, useId } from "react";
import { isUserRecentlyJoined } from "~/utils/userUtils";

// typescript usage
interface NewUserBadgeProps {
  createdAt?: Date | string;
  className?: string;
}

/**
 * An accessible badge component that shows the NEW logo for users
 * who registered within the last 7 days
 */
const NewUserBadge: React.FC<NewUserBadgeProps> = ({ // typescript usage
  createdAt,
  className = "",
}) => {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const badgeRef = useRef<HTMLDivElement>(null); // typescript usage
  const tooltipId = useId(); // Generate unique ID for aria-describedby

  // Don't render anything if createdAt is not provided
  if (!createdAt) return null;

  // Use the helper function to determine if user is new
  const isNew = isUserRecentlyJoined(createdAt);

  // Don't render anything if the user is not new
  if (!isNew) return null;

  const showTooltip = () => setIsTooltipVisible(true);
  const hideTooltip = () => setIsTooltipVisible(false);

  // Handle keyboard events
  const handleKeyDown = (e: React.KeyboardEvent) => { // typescript usage
    // Show tooltip when Space or Enter is pressed
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setIsTooltipVisible(true);
    }
    // Hide tooltip when Escape is pressed
    else if (e.key === "Escape") {
      setIsTooltipVisible(false);
    }
  };

  return (
    <div className={`relative inline-flex ${className}`} ref={badgeRef}>
      {/* Badge with keyboard accessibility */}
      <div
        role="img"
        aria-label="New user badge"
        aria-describedby={tooltipId}
        tabIndex={0}
        className="cursor-help rounded-full focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
        onMouseEnter={showTooltip}
        onMouseLeave={hideTooltip}
        onFocus={showTooltip}
        onBlur={hideTooltip}
        onClick={showTooltip}
        onKeyDown={handleKeyDown}
      >
        {/* Your custom NEW svg logo */}
        <img src="/logos/new-user-badge.svg" alt="NEW" className="h-8 w-8" />
      </div>

      {/* Accessible tooltip */}
      {isTooltipVisible && (
        <div
          id={tooltipId}
          role="tooltip"
          className="absolute top-full left-0 z-50 mt-2 w-48 rounded bg-white p-2 text-xs shadow-lg"
        >
          <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 bg-white"></div>
          <p className="font-medium text-gray-800">New Candidate</p>
          <p className="mt-1 text-gray-600">
            This candidate joined within the last 7 days.
          </p>
        </div>
      )}
    </div>
  );
};

export default memo(NewUserBadge);
