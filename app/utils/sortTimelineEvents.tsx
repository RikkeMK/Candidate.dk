import type { TimelineItemType } from "~/db/models/Candidate";

/**
 * Sort the timeline so that:
 * - Current positions (end == null/undefined) are at the top of the list
 * - Otherwise, sort descending by start date
 */
export function sortTimelineEvents(
  timeline: TimelineItemType[],
): TimelineItemType[] {
  // Return empty array if timeline is null or undefined
  if (!timeline || !Array.isArray(timeline)) {
    return [];
  }

  return [...timeline].sort((a, b) => {
    const aOngoing = !a.end;
    const bOngoing = !b.end;

    // 1) current timeline events first
    if (aOngoing && !bOngoing) return -1;
    if (!aOngoing && bOngoing) return 1;

    // 2) Among similarly "current" or "finished", sort descending by start
    const aStart = a.start ? new Date(a.start).getTime() : 0;
    const bStart = b.start ? new Date(b.start).getTime() : 0;
    return bStart - aStart;
  });
}
