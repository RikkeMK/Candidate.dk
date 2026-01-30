// ~/components/ProfileCompleteness.tsx

import React, { useState, useCallback, useEffect, useRef, useId } from "react";
import { Slider } from "~/components/ui/slider";

/*===============================================
=         Profile Completeness Display        =
===============================================*/

// typescript usage
interface ProfileCompletenessDisplayProps {
  percentage: number;
  size?: "sm" | "md" | "lg";
  showLabel?: boolean;
  showPercentage?: boolean;
  className?: string;
}

export function ProfileCompletenessDisplay({
  percentage,
  size = "md",
  showLabel = true,
  showPercentage = true,
  className = "",
}: ProfileCompletenessDisplayProps) { // typescript usage
  const getBarHeight = () => {
    switch (size) {
      case "sm":
        return "h-1.5";
      case "lg":
        return "h-3";
      default:
        return "h-2";
    }
  };

  const getTextSize = () => {
    switch (size) {
      case "sm":
        return "text-xs";
      case "lg":
        return "text-base";
      default:
        return "text-sm";
    }
  };

  const getCompletenessColor = (percentage: number) => { // typescript usage
    if (percentage >= 80) return "bg-green-500";
    if (percentage >= 60) return "bg-yellow-500";
    if (percentage >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  const getCompletenessText = (percentage: number) => { // typescript usage
    if (percentage >= 80) return "Excellent";
    if (percentage >= 60) return "Good";
    if (percentage >= 40) return "Fair";
    return "Needs work";
  };

  return (
    <div className={`space-y-1 ${className}`}>
      {showLabel && (
        <div className="flex items-center justify-between">
          <span className={`${getTextSize()} text-gray-600`}>
            Profile Completeness
          </span>
          {showPercentage && (
            <div className="flex items-center space-x-2">
              <span className={`${getTextSize()} font-medium text-gray-900`}>
                {percentage}%
              </span>
              <span className={`${getTextSize()} text-gray-500`}>
                • {getCompletenessText(percentage)}
              </span>
            </div>
          )}
        </div>
      )}

      <div className={`w-full rounded-full bg-gray-200 ${getBarHeight()}`}>
        <div
          className={`${getBarHeight()} rounded-full transition-all duration-500 ease-out ${getCompletenessColor(
            percentage,
          )}`}
          style={{ width: `${Math.min(percentage, 100)}%` }}
        />
      </div>

      {!showLabel && showPercentage && (
        <div className="text-center">
          <span className={`${getTextSize()} font-medium text-gray-900`}>
            {percentage}%
          </span>
        </div>
      )}
    </div>
  );
}

/*===============================================
=         Profile Completeness Badge          =
===============================================*/

export function ProfileCompletenessBadge({
  percentage,
  hasPersonalVideo = false, // 🎥 UPDATED: Changed from hasVideo to hasPersonalVideo
  className = "",
  showTooltip = true,
}: { // typescript usage
  percentage: number;
  hasPersonalVideo?: boolean; // 🎥 UPDATED: Changed prop name to match hook
  className?: string;
  showTooltip?: boolean;
}) {
  const [isTooltipVisible, setIsTooltipVisible] = useState(false);
  const [isVideoTooltipVisible, setIsVideoTooltipVisible] = useState(false);
  const badgeRef = useRef<HTMLDivElement>(null); // typescript usage
  const videoRef = useRef<HTMLDivElement>(null); // typescript usage
  const tooltipId = useId();
  const videoTooltipId = useId();

  const getTooltipText = (percentage: number) => { // typescript usage
    if (percentage === 100) return "Complete profile - all sections filled out";
    if (percentage >= 80)
      return "Profile is well-detailed with most sections completed";
    if (percentage >= 60) return "Profile has good coverage of key information";
    if (percentage >= 40) return "Profile covers basic information";
    return "Profile has room for additional details";
  };

  const showTooltipHandler = () => setIsTooltipVisible(true);
  const hideTooltipHandler = () => setIsTooltipVisible(false);

  const showVideoTooltipHandler = () => setIsVideoTooltipVisible(true);
  const hideVideoTooltipHandler = () => setIsVideoTooltipVisible(false);

  // Handle keyboard events
  const handleKeyDown = (e: React.KeyboardEvent) => { // typescript usage
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setIsTooltipVisible(true);
    } else if (e.key === "Escape") {
      setIsTooltipVisible(false);
    }
  };

  const handleVideoKeyDown = (e: React.KeyboardEvent) => { // typescript usage
    if (e.key === " " || e.key === "Enter") {
      e.preventDefault();
      setIsVideoTooltipVisible(true);
    } else if (e.key === "Escape") {
      setIsVideoTooltipVisible(false);
    }
  };

  // 🎯 COMPLETION BADGE COMPONENT
  const completionBadge = () => {
    // For 100% completion - show SVG badge
    if (percentage === 100) {
      return (
        <div className="relative inline-flex" ref={badgeRef}>
          <img
            src="/badges/completed-profile-badge.svg"
            alt="Completed Profile"
            className="h-6 w-6 cursor-help focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
            role="img"
            aria-label="Profile 100% complete"
            aria-describedby={showTooltip ? tooltipId : undefined}
            tabIndex={showTooltip ? 0 : -1}
            onMouseEnter={showTooltip ? showTooltipHandler : undefined}
            onMouseLeave={showTooltip ? hideTooltipHandler : undefined}
            onFocus={showTooltip ? showTooltipHandler : undefined}
            onBlur={showTooltip ? hideTooltipHandler : undefined}
            onClick={showTooltip ? showTooltipHandler : undefined}
            onKeyDown={showTooltip ? handleKeyDown : undefined}
            onError={(e) => {
              console.error("❌ Failed to load completion SVG");
              // Fallback to green checkmark
              e.currentTarget.style.display = "none";
              const fallback = e.currentTarget
                .nextElementSibling as HTMLElement; // typescript usage
              if (fallback) fallback.style.display = "inline-flex";
            }}
          />
          {/* Fallback if SVG fails */}
          <span
            className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-500 text-xs font-bold text-white"
            style={{ display: "none" }}
          >
            ✓
          </span>

          {/* Tooltip for completion badge */}
          {showTooltip && isTooltipVisible && (
            <div
              id={tooltipId}
              role="tooltip"
              className="absolute top-full left-0 z-50 mt-2 w-48 rounded border bg-white p-2 text-xs shadow-lg"
            >
              <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 border-t border-l bg-white"></div>
              <p className="font-medium text-gray-800">Complete Profile</p>
              <p className="mt-1 text-gray-600">{getTooltipText(percentage)}</p>
            </div>
          )}
        </div>
      );
    }

    // For other percentages - show percentage badge
    return (
      <div className="relative inline-flex" ref={badgeRef}>
        <span
          role="img"
          aria-label={`Profile ${percentage}% complete`}
          aria-describedby={showTooltip ? tooltipId : undefined}
          tabIndex={showTooltip ? 0 : -1}
          className="inline-flex cursor-help items-center rounded-full border border-blue-200 bg-blue-100 px-2 py-1 text-xs font-medium text-blue-800 focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
          onMouseEnter={showTooltip ? showTooltipHandler : undefined}
          onMouseLeave={showTooltip ? hideTooltipHandler : undefined}
          onFocus={showTooltip ? showTooltipHandler : undefined}
          onBlur={showTooltip ? hideTooltipHandler : undefined}
          onClick={showTooltip ? showTooltipHandler : undefined}
          onKeyDown={showTooltip ? handleKeyDown : undefined}
        >
          {percentage}%
        </span>

        {/* Tooltip for percentage badge */}
        {showTooltip && isTooltipVisible && (
          <div
            id={tooltipId}
            role="tooltip"
            className="absolute top-full left-0 z-50 mt-2 w-48 rounded border bg-white p-2 text-xs shadow-lg"
          >
            <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 border-t border-l bg-white"></div>
            <p className="font-medium text-gray-800">Profile Completion</p>
            <p className="mt-1 text-gray-600">{getTooltipText(percentage)}</p>
          </div>
        )}
      </div>
    );
  };

  // 🎥 VIDEO BADGE COMPONENT
  const videoBadge = () => {
    if (!hasPersonalVideo) return null; // 🎥 UPDATED: Changed from hasVideo

    return (
      <div className="relative inline-flex" ref={videoRef}>
        <img
          src="/badges/video-badge.svg"
          alt="Has Video"
          className="h-6 w-6 cursor-help focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 focus:outline-none"
          role="img"
          aria-label="Profile has video"
          aria-describedby={showTooltip ? videoTooltipId : undefined}
          tabIndex={showTooltip ? 0 : -1}
          onMouseEnter={showTooltip ? showVideoTooltipHandler : undefined}
          onMouseLeave={showTooltip ? hideVideoTooltipHandler : undefined}
          onFocus={showTooltip ? showVideoTooltipHandler : undefined}
          onBlur={showTooltip ? hideVideoTooltipHandler : undefined}
          onClick={showTooltip ? showVideoTooltipHandler : undefined}
          onKeyDown={showTooltip ? handleVideoKeyDown : undefined}
          onError={(e) => {
            console.error("❌ Failed to load video SVG");
            // Fallback to video emoji
            e.currentTarget.style.display = "none";
            const fallback = e.currentTarget.nextElementSibling as HTMLElement; // typescript usage
            if (fallback) fallback.style.display = "inline-flex";
          }}
        />
        {/* Fallback if SVG fails */}
        <span
          className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-blue-500 text-xs text-white"
          style={{ display: "none" }}
        >
          🎥
        </span>

        {/* Tooltip for video badge */}
        {showTooltip && isVideoTooltipVisible && (
          <div
            id={videoTooltipId}
            role="tooltip"
            className="absolute top-full left-0 z-50 mt-2 w-48 rounded border bg-white p-2 text-xs shadow-lg"
          >
            <div className="absolute -top-2 left-3 h-3 w-3 rotate-45 border-t border-l bg-white"></div>
            <p className="font-medium text-gray-800">Video Profile</p>
            <p className="mt-1 text-gray-600">
              This candidate has uploaded a personal introduction video
            </p>
          </div>
        )}
      </div>
    );
  };

  // 🎯 RETURN BADGES WITH PROPER SPACING
  if (!hasPersonalVideo) {
    // 🎥 UPDATED: Changed from hasVideo
    // Only show completion badge
    return <div className={className}>{completionBadge()}</div>;
  }

  // Show both badges with spacing
  return (
    <div className={`flex items-center gap-1 ${className}`}>
      {completionBadge()}
      {videoBadge()}
    </div>
  );
}

/*===============================================
=         Slider for FilterSidebar            =
===============================================*/

// typescript usage
interface CompletenessFilterProps {
  value: number[];
  onValueChange: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  className?: string;
}

export function CompletenessFilter({
  value,
  onValueChange,
  onValueCommit,
  className = "",
}: CompletenessFilterProps) { // typescript usage
  // Local state for smooth UI updates
  const [localValue, setLocalValue] = useState(value);
  const [isDragging, setIsDragging] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);

  // Debounce timer
  const debounceTimer = useRef<NodeJS.Timeout | null>(null); // typescript usage
  const isInitialMount = useRef(true);

  const currentValue = localValue[0] || 0;

  // Only sync with external value if user hasn't interacted or it's initial mount
  useEffect(() => {
    if (isInitialMount.current) {
      setLocalValue(value);
      isInitialMount.current = false;
    } else if (!isDragging && !hasUserInteracted) {
      setLocalValue(value);
    }
  }, [value, isDragging, hasUserInteracted]);

  const getCompletenessText = (percentage: number) => { // typescript usage
    return `${percentage}% profile completion`;
  };

  // Handle slider value changes (immediate UI update)
  const handleValueChange = useCallback((newValue: number[]) => { // typescript usage
    setLocalValue(newValue);
    setIsDragging(true);
    setHasUserInteracted(true);

    // Clear existing timer
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Don't trigger onValueChange during dragging - only on commit
  }, []);

  // Handle slider commit (when user releases)
  const handleValueCommit = useCallback(
    (newValue: number[]) => { // typescript usage
      setIsDragging(false);

      // Clear debounce timer
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      // Apply change immediately when user releases
      if (onValueCommit) {
        onValueCommit(newValue);
      } else {
        onValueChange(newValue);
      }

      // Reset interaction flag after a short delay
      setTimeout(() => {
        setHasUserInteracted(false);
      }, 1000);
    },
    [onValueChange, onValueCommit],
  );

  // Handle preset button clicks (immediate)
  const handlePresetClick = (preset: number) => { // typescript usage
    const newValue = [preset];
    setLocalValue(newValue);
    setIsDragging(false);
    setHasUserInteracted(true);

    // Clear any pending debounce
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    // Apply immediately for preset clicks
    if (onValueCommit) {
      onValueCommit(newValue);
    } else {
      onValueChange(newValue);
    }

    // Reset interaction flag after a short delay
    setTimeout(() => {
      setHasUserInteracted(false);
    }, 1000);
  };

  // Cleanup timer on unmount
  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }
    };
  }, []);

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-700">Minimum completeness</span>
        <span className="text-sm font-medium text-blue-600">
          {currentValue}%
          {isDragging && (
            <span className="ml-1 animate-pulse text-xs text-gray-500">●</span>
          )}
        </span>
      </div>

      <div className="space-y-3">
        <Slider
          value={localValue}
          onValueChange={handleValueChange}
          onValueCommit={handleValueCommit}
          max={100}
          min={0}
          step={10}
          className="w-full"
        />

        <div className="flex justify-between text-xs text-gray-500">
          <span>10%</span>
          <span>30%</span>
          <span>50%</span>
          <span>70%</span>
          <span>90%</span>
        </div>
      </div>

      {currentValue > 0 && (
        <p className="rounded bg-blue-50 p-2 text-xs text-gray-600">
          Showing candidates with at least {currentValue}% profile completion
          {isDragging && <span className="ml-1 text-blue-500">⟳</span>}
        </p>
      )}

      {/* Quick preset buttons */}
      <div className="flex flex-wrap gap-2">
        {[0, 20, 40, 60, 80, 100].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => handlePresetClick(preset)}
            className={`rounded px-2 py-1 text-xs transition-colors ${
              currentValue === preset
                ? "bg-[#242887] text-white"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {preset === 0 ? "All" : `${preset}%`}
          </button>
        ))}
      </div>
    </div>
  );
}

/*===============================================
=         Compact Slider for FilterSidebar    =
===============================================*/

export function CompactCompletenessSlider({
  value,
  onValueChange,
  onValueCommit,
  className = "",
}: CompletenessFilterProps) { // typescript usage
  const [localValue, setLocalValue] = useState(value);
  const [isDragging, setIsDragging] = useState(false);

  const currentValue = localValue[0] || 0;

  // Sync with external value
  useEffect(() => {
    if (!isDragging) {
      setLocalValue(value);
    }
  }, [value, isDragging]);

  const handleValueChange = useCallback((newValue: number[]) => { // typescript usage
    setLocalValue(newValue);
    setIsDragging(true);
  }, []);

  const handleValueCommit = useCallback(
    (newValue: number[]) => { // typescript usage
      setIsDragging(false);
      if (onValueCommit) {
        onValueCommit(newValue);
      } else {
        onValueChange(newValue);
      }
    },
    [onValueChange, onValueCommit],
  );

  const handlePresetClick = (preset: number) => { // typescript usage
    const newValue = [preset];
    setLocalValue(newValue);
    setIsDragging(false);
    if (onValueCommit) {
      onValueCommit(newValue);
    } else {
      onValueChange(newValue);
    }
  };

  return (
    <div className={`space-y-3 ${className}`}>
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-700">Min completion</span>
        <span className="text-sm font-medium text-blue-600">
          {currentValue}%
        </span>
      </div>

      <Slider
        value={localValue}
        onValueChange={handleValueChange}
        onValueCommit={handleValueCommit}
        max={100}
        min={0}
        step={10}
        className="w-full"
      />

      {/* Compact preset buttons */}
      <div className="grid grid-cols-3 gap-1">
        {[0, 50, 100].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => handlePresetClick(preset)}
            className={`rounded px-2 py-1 text-xs transition-colors ${
              currentValue === preset
                ? "bg-[#242887] text-white"
                : "border border-gray-300 bg-white text-gray-700 hover:bg-gray-50"
            }`}
          >
            {preset === 0 ? "All" : `${preset}%`}
          </button>
        ))}
      </div>

      {currentValue > 0 && (
        <p className="text-xs text-gray-600">Min {currentValue}% completion</p>
      )}
    </div>
  );
}
