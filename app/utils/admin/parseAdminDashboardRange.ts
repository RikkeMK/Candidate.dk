import type {
  AdminBoundedPresetId,
  AdminDashboardPreset,
  AdminDashboardRange,
} from "~/utils/admin/types";

const DEFAULT_RANGE_DAYS = 7;
const DAY_MS = 24 * 60 * 60 * 1000;
const BOUNDED_PRESETS: readonly AdminBoundedPresetId[] = [
  "7days",
  "1month",
  "3months",
];

// Return a new date shifted by a number of days.
function addDays(date: Date, days: number): Date {
  const result = new Date(date);
  result.setDate(result.getDate() + days);
  return result;
}

// Return a new date shifted by a number of months.
function addMonths(date: Date, months: number): Date {
  const result = new Date(date);
  result.setMonth(result.getMonth() + months);
  return result;
}

// Label used in the UI for each preset.
function getPresetLabel(preset: AdminDashboardPreset): string {
  switch (preset) {
    case "7days":
      return "Last 7 days";
    case "1month":
      return "Last month";
    case "3months":
      return "Last 3 months";
    case "custom":
      return "Custom range";
  }
}

// Parse a YYYY-MM-DD query value into a Date.
function parseDateParam(value: string | null): Date | null {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);
  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);
  return Number.isNaN(date.getTime()) ? null : date;
}

// Expand dates to full-day boundaries for filtering.
function normalizeRange(from: Date, to: Date) {
  const fromDate = new Date(from);
  const toDate = new Date(to);
  fromDate.setHours(0, 0, 0, 0);
  toDate.setHours(23, 59, 59, 999);

  return {
    fromDate,
    toDate,
  };
}

// Detect whether a range matches one of the built-in presets.
function getPresetForRange(
  fromDate: Date,
  toDate: Date,
  now: Date,
): AdminDashboardPreset {
  for (const preset of BOUNDED_PRESETS) {
    const { from, to } = getAdminPresetDateRange(preset, now);
    const normalizedPreset = normalizeRange(from, to);

    if (
      fromDate.getTime() === normalizedPreset.fromDate.getTime() &&
      toDate.getTime() === normalizedPreset.toDate.getTime()
    ) {
      return preset;
    }
  }

  return "custom";
}

// Build the shared admin range object used by loader and UI.
function createAdminRange(
  preset: AdminDashboardPreset,
  fromDate: Date,
  toDate: Date,
): AdminDashboardRange {
  return {
    preset,
    fromDate,
    toDate,
    dateFilter: {
      $gte: fromDate,
      $lte: toDate,
    },
    snapshotRange: {
      from: fromDate,
      to: toDate,
    },
    uiLabel: getPresetLabel(preset),
  };
}

// Default to the last 7 days when no valid range is provided.
function buildDefaultRange(now: Date): AdminDashboardRange {
  const to = new Date(now);
  const from = new Date(now.getTime() - DEFAULT_RANGE_DAYS * DAY_MS);
  const { fromDate, toDate } = normalizeRange(from, to);

  return createAdminRange("7days", fromDate, toDate);
}

// Resolve a preset id into concrete from/to dates.
export function getAdminPresetDateRange(
  preset: AdminBoundedPresetId,
  now = new Date(),
): { from: Date; to: Date } {
  const to = new Date(now);

  switch (preset) {
    case "7days":
      return { from: addDays(to, -7), to };
    case "1month":
      return { from: addMonths(to, -1), to };
    case "3months":
      return { from: addMonths(to, -3), to };
  }
}

// Parse and normalize the admin dashboard date range from query params.
export function parseAdminDashboardRangeFromSearchParams(
  urlParams: URLSearchParams,
  now = new Date(),
): AdminDashboardRange {
  const fromParam = urlParams.get("from");
  const toParam = urlParams.get("to");
  const parsedFrom = parseDateParam(fromParam);
  const parsedTo = parseDateParam(toParam);

  if (!parsedFrom || !parsedTo) {
    return buildDefaultRange(now);
  }

  const { fromDate, toDate } = normalizeRange(parsedFrom, parsedTo);
  const preset = getPresetForRange(fromDate, toDate, now);

  return createAdminRange(preset, fromDate, toDate);
}

// Parse the admin dashboard range directly from a Request URL.
export function parseAdminDashboardRange(
  request: Request,
  now = new Date(),
): AdminDashboardRange {
  const url = new URL(request.url);
  return parseAdminDashboardRangeFromSearchParams(url.searchParams, now);
}
