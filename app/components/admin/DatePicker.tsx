import { useEffect, useMemo, useState } from "react";
import type { DateRange } from "react-day-picker";
import { cn } from "~/lib/utils";
import { useSearchParams } from "react-router";
import {
  DateRangePicker,
  type DateRangePreset,
} from "~/components/ui/date-range-picker";
import {
  getAdminPresetDateRange,
  parseAdminDashboardRangeFromSearchParams,
} from "~/utils/admin/parseAdminDashboardRange";
import type {
  AdminBoundedPresetId,
  AdminCompleteDateRange,
  AdminDatePickerState,
} from "~/utils/admin/types";

const BOUNDED_PRESET_IDS: readonly AdminBoundedPresetId[] = [
  "7days",
  "1month",
  "3months",
];
const PRESET_LABELS: Record<AdminBoundedPresetId, string> = {
  "7days": "7 days",
  "1month": "1 month",
  "3months": "3 months",
};

// Format a date as YYYY-MM-DD for URL query params.
function formatDateForParam(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

// Check if a preset id is one of the supported fixed-range presets.
function isBoundedPresetId(value: string): value is AdminBoundedPresetId {
  return (BOUNDED_PRESET_IDS as readonly string[]).includes(value);
}

// Convert a preset id into a concrete from/to date range.
function getPresetRange(
  presetId: AdminBoundedPresetId,
  today: Date,
): AdminCompleteDateRange {
  const range = getAdminPresetDateRange(presetId, today);
  return { from: range.from, to: range.to };
}

// True only when both dates are selected.
function isCompleteRange(
  range: DateRange | undefined,
): range is AdminCompleteDateRange {
  return Boolean(range?.from && range?.to);
}

// Pick the range that should be written to the URL (preset or custom).
function getUrlRange(
  activePresetId: string,
  selectedRange: DateRange | undefined,
  today: Date,
): AdminCompleteDateRange | null {
  if (isBoundedPresetId(activePresetId)) {
    return getPresetRange(activePresetId, today);
  }

  return isCompleteRange(selectedRange) ? selectedRange : null;
}

// Write the selected range to URL params, or clear them when no range is active.
function applyRangeParams(
  params: URLSearchParams,
  range: AdminCompleteDateRange | null,
) {
  if (!range) {
    params.delete("from");
    params.delete("to");
    return;
  }

  params.set("from", formatDateForParam(range.from));
  params.set("to", formatDateForParam(range.to));
}

// Build picker state from the current URL and resolve matching presets.
function getPickerStateFromUrl(
  urlParams: URLSearchParams,
  today: Date,
): AdminDatePickerState {
  const adminRange = parseAdminDashboardRangeFromSearchParams(urlParams, today);
  return adminRange.preset === "custom"
    ? {
        range: { from: adminRange.fromDate, to: adminRange.toDate },
        activePresetId: "",
      }
    : {
        range: getPresetRange(adminRange.preset, today),
        activePresetId: adminRange.preset,
      };
}

export function AdminDatePicker({
  className,
}: React.HTMLAttributes<HTMLDivElement>) {
  const [searchParams, setSearchParams] = useSearchParams();
  const urlQuery = searchParams.toString();
  const urlParams = useMemo(() => new URLSearchParams(urlQuery), [urlQuery]);

  const today = useMemo(() => new Date(), []);
  const urlState = useMemo(
    () => getPickerStateFromUrl(urlParams, today),
    [urlParams, today],
  );
  const [selectedRange, setSelectedRange] = useState<DateRange | undefined>(
    urlState.range,
  );
  const [activePresetId, setActivePresetId] = useState<string>(
    urlState.activePresetId,
  );

  useEffect(() => {
    setSelectedRange(urlState.range);
    setActivePresetId(urlState.activePresetId);
  }, [urlState]);

  useEffect(() => {
    const nextParams = new URLSearchParams(urlQuery);
    const rangeForUrl = getUrlRange(activePresetId, selectedRange, today);

    // Wait until the user has picked both dates before updating the URL.
    if (selectedRange?.from && !selectedRange.to) return;

    // Always store the resolved range in the URL so server and client use the same period.
    applyRangeParams(nextParams, rangeForUrl);

    if (nextParams.toString() !== urlQuery) {
      setSearchParams(nextParams, { replace: true });
    }
  }, [activePresetId, selectedRange, setSearchParams, today, urlQuery]);

  return (
    <DateRangePicker
      className={cn("grid gap-2", className)}
      value={selectedRange}
      activePresetId={activePresetId}
      maxDate={today}
      numberOfMonths={1}
      placeholder="Choose period"
      presets={getAdminPresets(today)}
      onChange={setSelectedRange}
      onPresetSelect={setActivePresetId}
    />
  );
}

function getAdminPresets(today: Date): DateRangePreset[] {
  return BOUNDED_PRESET_IDS.map((id) => ({
    id,
    label: PRESET_LABELS[id],
    range: getPresetRange(id, today),
  }));
}
