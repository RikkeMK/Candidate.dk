import { useState, useEffect } from "react";
import { addDays, addMonths, format } from "date-fns";
import type { DateRange } from "react-day-picker";
import { cn } from "~/lib/utils";
import { useSearchParams } from "react-router";
import {
  DateRangePicker,
  type DateRangePreset,
} from "~/components/ui/date-range-picker";

// Admin-specific adapter that syncs selected date range with URL params.
export function AdminDatePicker({
  className,
}: React.HTMLAttributes<HTMLDivElement>) {
  const [searchParams, setSearchParams] = useSearchParams();

  // Get date parameters from URL (if any)
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  // Set initial date range state - either from URL or default to last 7 days
  const [dateRange, setDateRange] = useState<DateRange | undefined>(() => {
    if (fromParam || toParam) {
      return {
        from: fromParam ? new Date(fromParam) : undefined,
        to: toParam ? new Date(toParam) : undefined,
      };
    }
    return { from: addDays(new Date(), -7), to: new Date() };
  });

  // Track which quick-select button is active (7d, 1m, 3m, all time)
  const [activeButton, setActiveButton] = useState<string>(
    // Figure out which button matches the current date range in URL
    getButtonForDateRange(fromParam, toParam),
  );

  // Today's date for calendar restrictions
  const today = new Date();

  // Update URL when date range changes (without page reload)
  useEffect(() => {
    const newParams = new URLSearchParams(searchParams);

    // Update or remove "from" parameter
    if (dateRange?.from) {
      newParams.set("from", format(dateRange.from, "yyyy-MM-dd"));
    } else {
      newParams.delete("from");
    }

    // Update or remove "to" parameter
    if (dateRange?.to) {
      newParams.set("to", format(dateRange.to, "yyyy-MM-dd"));
    } else {
      newParams.delete("to");
    }

    // For "all time" selection, remove both parameters
    if (activeButton === "alltime") {
      newParams.delete("from");
      newParams.delete("to");
    }

    // Update URL without causing navigation/reload
    setSearchParams(newParams, { replace: true });
  }, [dateRange, activeButton, searchParams, setSearchParams]);

  return (
    <DateRangePicker
      className={cn("grid gap-2", className)}
      value={dateRange}
      activePresetId={activeButton}
      maxDate={today}
      placeholder="All time"
      presets={getAdminPresets(today)}
      onChange={setDateRange}
      onPresetSelect={setActiveButton}
    />
  );
}

function getAdminPresets(today: Date): DateRangePreset[] {
  return [
    {
      id: "7days",
      label: "7 days",
      range: { from: addDays(today, -7), to: today },
    },
    {
      id: "1month",
      label: "1 month",
      range: { from: addMonths(today, -1), to: today },
    },
    {
      id: "3months",
      label: "3 months",
      range: { from: addMonths(today, -3), to: today },
    },
    {
      id: "alltime",
      label: "All time",
      range: undefined,
    },
  ];
}

// Helper function to determine which button should be active based on date range
function getButtonForDateRange(
  fromParam: string | null,
  toParam: string | null,
): string {
  if (!fromParam && !toParam) return "7days";
  if (!fromParam || !toParam) return "";

  const fromDate = new Date(fromParam);
  const toDate = new Date(toParam);
  const diffDays = Math.round(
    (toDate.getTime() - fromDate.getTime()) / (1000 * 60 * 60 * 24),
  );

  if (diffDays === 7) return "7days";
  if (diffDays >= 28 && diffDays <= 31) return "1month";
  if (diffDays >= 89 && diffDays <= 92) return "3months";

  return "";
}
