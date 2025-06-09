// ~/components/BadgeFilter.tsx
import { useState, useId, useRef } from "react";
import { Checkbox } from "~/components/ui/checkbox";

interface BadgeFilterProps {
  currentFilters: URLSearchParams;
  className?: string;
}

export default function BadgeFilter({
  currentFilters,
  className = "",
}: BadgeFilterProps) {
  // Tooltip states
  const [completedTooltipVisible, setCompletedTooltipVisible] = useState(false);
  const [videoTooltipVisible, setVideoTooltipVisible] = useState(false);
  const [newUsersTooltipVisible, setNewUsersTooltipVisible] = useState(false);

  const completedBadgeRef = useRef<HTMLDivElement>(null);
  const videoBadgeRef = useRef<HTMLDivElement>(null);
  const newUsersBadgeRef = useRef<HTMLDivElement>(null);
  const completedTooltipId = useId();
  const videoTooltipId = useId();
  const newUsersTooltipId = useId();

  // Check if filters are active
  const isCompletedFilterActive =
    currentFilters.get("minCompleteness") === "100";
  const isVideoFilterActive = currentFilters.has("hasVideo");
  const isNewUsersFilterActive = currentFilters.has("newOnly");

  return (
    <div className={`rounded-lg bg-gray-50 p-6 shadow-sm ${className}`}>
      <h3 className="mb-4 text-lg font-medium">Achievement Badges</h3>
      <div className="space-y-3">
        {/* Completed Profile Badge Filter */}
        <label className="flex items-center gap-3">
          <Checkbox
            name="minCompleteness"
            value="100"
            defaultChecked={isCompletedFilterActive}
          />
          <div className="flex items-center gap-2">
            <div
              ref={completedBadgeRef}
              className="relative"
              onMouseEnter={() => setCompletedTooltipVisible(true)}
              onMouseLeave={() => setCompletedTooltipVisible(false)}
              onFocus={() => setCompletedTooltipVisible(true)}
              onBlur={() => setCompletedTooltipVisible(false)}
            >
              <img
                src="/badges/completed-profile-badge.svg"
                alt="Completed Profile Badge"
                className="h-8 w-8"
                onError={(e) => {
                  // Fallback to emoji if SVG fails
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget
                    .nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-green-500 text-sm font-bold text-white">
                ✓
              </span>

              {/* Tooltip for completed badge */}
              {completedTooltipVisible && (
                <div
                  id={completedTooltipId}
                  role="tooltip"
                  className="absolute top-full left-0 z-50 mt-2 w-48 rounded border bg-white p-2 text-xs shadow-lg"
                >
                  <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 border-t border-l bg-white"></div>
                  <p className="font-medium text-gray-800">Complete Profiles</p>
                  <p className="mt-1 text-gray-600">
                    Show only candidates with 100% completed profiles.
                  </p>
                </div>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700">
              Complete Profiles
            </span>
          </div>
        </label>

        {/* Video Badge Filter */}
        <label className="flex items-center gap-3">
          <Checkbox
            name="hasVideo"
            value="true"
            defaultChecked={isVideoFilterActive}
          />
          <div className="flex items-center gap-2">
            <div
              ref={videoBadgeRef}
              className="relative"
              onMouseEnter={() => setVideoTooltipVisible(true)}
              onMouseLeave={() => setVideoTooltipVisible(false)}
              onFocus={() => setVideoTooltipVisible(true)}
              onBlur={() => setVideoTooltipVisible(false)}
            >
              <img
                src="/badges/video-badge.svg"
                alt="Video Badge"
                className="h-8 w-8"
                onError={(e) => {
                  // Fallback to emoji if SVG fails
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget
                    .nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-blue-500 text-sm text-white">
                🎥
              </span>

              {/* Tooltip for video badge */}
              {videoTooltipVisible && (
                <div
                  id={videoTooltipId}
                  role="tooltip"
                  className="absolute top-full left-0 z-50 mt-2 w-48 rounded border bg-white p-2 text-xs shadow-lg"
                >
                  <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 border-t border-l bg-white"></div>
                  <p className="font-medium text-gray-800">Video Profiles</p>
                  <p className="mt-1 text-gray-600">
                    Show only candidates who have uploaded introduction videos.
                  </p>
                </div>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700">
              Video Profiles
            </span>
          </div>
        </label>

        {/* New Users Badge Filter */}
        <label className="flex items-center gap-3">
          <Checkbox
            name="newOnly"
            value="true"
            defaultChecked={isNewUsersFilterActive}
          />
          <div className="flex items-center gap-2">
            <div
              ref={newUsersBadgeRef}
              className="relative"
              onMouseEnter={() => setNewUsersTooltipVisible(true)}
              onMouseLeave={() => setNewUsersTooltipVisible(false)}
              onFocus={() => setNewUsersTooltipVisible(true)}
              onBlur={() => setNewUsersTooltipVisible(false)}
            >
              <img
                src="/logos/new-user-badge.svg"
                alt="New User Badge"
                className="h-8 w-8"
                onError={(e) => {
                  // Fallback to emoji if SVG fails
                  e.currentTarget.style.display = "none";
                  const fallback = e.currentTarget
                    .nextElementSibling as HTMLElement;
                  if (fallback) fallback.style.display = "flex";
                }}
              />
              <span className="hidden h-8 w-8 items-center justify-center rounded-full bg-purple-500 text-sm text-white">
                ✨
              </span>

              {/* Tooltip for new users badge */}
              {newUsersTooltipVisible && (
                <div
                  id={newUsersTooltipId}
                  role="tooltip"
                  className="absolute top-full left-0 z-50 mt-2 w-48 rounded border bg-white p-2 text-xs shadow-lg"
                >
                  <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 border-t border-l bg-white"></div>
                  <p className="font-medium text-gray-800">New Users</p>
                  <p className="mt-1 text-gray-600">
                    Show only users who joined within the last 7 days.
                  </p>
                </div>
              )}
            </div>
            <span className="text-sm font-medium text-gray-700">New Users</span>
          </div>
        </label>
      </div>
    </div>
  );
}
