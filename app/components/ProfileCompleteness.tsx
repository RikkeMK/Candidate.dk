// ~/components/ProfileCompleteness.tsx
import React, { useState, useCallback, useEffect, useRef } from "react";
import { Slider } from "~/components/ui/slider";

/*===============================================
=         Profile Completeness Display        =
===============================================*/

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
}: ProfileCompletenessDisplayProps) {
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

  const getCompletenessColor = (percentage: number) => {
    if (percentage >= 80) return "bg-green-500";
    if (percentage >= 60) return "bg-yellow-500";
    if (percentage >= 40) return "bg-orange-500";
    return "bg-red-500";
  };

  const getCompletenessText = (percentage: number) => {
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
  className = "",
}: {
  percentage: number;
  className?: string;
}) {
  const getCompletenessColor = (percentage: number) => {
    if (percentage >= 80) return "bg-green-100 text-green-800 border-green-200";
    if (percentage >= 60)
      return "bg-yellow-100 text-yellow-800 border-yellow-200";
    if (percentage >= 40)
      return "bg-orange-100 text-orange-800 border-orange-200";
    return "bg-red-100 text-red-800 border-red-200";
  };

  const getIcon = (percentage: number) => {
    if (percentage >= 80) return "✅";
    if (percentage >= 60) return "⚡";
    if (percentage >= 40) return "🔶";
    return "⚠️";
  };

  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-1 text-xs font-medium ${getCompletenessColor(
        percentage,
      )} ${className}`}
    >
      <span className="mr-1">{getIcon(percentage)}</span>
      {percentage}% Complete
    </span>
  );
}

/*===============================================
=         Slider for FilterSidebar            =
===============================================*/

interface CompletenessSliderProps {
  value: number[];
  onValueChange: (value: number[]) => void;
  onValueCommit?: (value: number[]) => void;
  className?: string;
}

export function CompletenessSlider({
  value,
  onValueChange,
  onValueCommit,
  className = "",
}: CompletenessSliderProps) {
  // Local state for smooth UI updates
  const [localValue, setLocalValue] = useState(value);
  const [isDragging, setIsDragging] = useState(false);
  const [hasUserInteracted, setHasUserInteracted] = useState(false);

  // Debounce timer
  const debounceTimer = useRef<NodeJS.Timeout | null>(null);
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

  const getCompletenessColor = (percentage: number) => {
    if (percentage >= 80) return "text-green-600";
    if (percentage >= 60) return "text-yellow-600";
    if (percentage >= 40) return "text-orange-600";
    return "text-red-600";
  };

  const getCompletenessText = (percentage: number) => {
    if (percentage >= 80) return "Excellent";
    if (percentage >= 60) return "Good";
    if (percentage >= 40) return "Fair";
    return "Basic";
  };

  // Handle slider value changes (immediate UI update)
  const handleValueChange = useCallback((newValue: number[]) => {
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
    (newValue: number[]) => {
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
  const handlePresetClick = (preset: number) => {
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
        <span
          className={`text-sm font-medium ${getCompletenessColor(currentValue)}`}
        >
          {currentValue}%
          {currentValue > 0 && ` • ${getCompletenessText(currentValue)}`}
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
          <span>0%</span>
          <span>25%</span>
          <span>50%</span>
          <span>75%</span>
          <span>100%</span>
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
        {[0, 25, 50, 75, 100].map((preset) => (
          <button
            key={preset}
            type="button"
            onClick={() => handlePresetClick(preset)}
            className={`rounded px-2 py-1 text-xs transition-colors ${
              currentValue === preset
                ? "bg-blue-600 text-white"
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
