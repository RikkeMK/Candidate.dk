/**
 * Calculates a filter for the previous time period based on current filters
 * @param dateFilter Current date filter object (from createDateFilter)
 * @param snapshotFrom From snapshot data
 * @param snapshotTo To snapshot data
 * @returns MongoDB filter object for the previous time period
 */
export function calculatePreviousPeriodFilter(
  dateFilter: Record<string, any>,
  snapshotFrom: any[],
  snapshotTo: any[],
) {
  // If using explicit date filters from URL
  if (Object.keys(dateFilter).length > 0) {
    const currentFrom = dateFilter.$gte;
    const currentTo = dateFilter.$lte;

    if (currentFrom && currentTo) {
      // Calculate duration of the current period
      const durationMs = currentTo.getTime() - currentFrom.getTime();

      // Create previous period of equal length
      return {
        createdAt: {
          $gte: new Date(currentFrom.getTime() - durationMs),
          $lt: currentFrom,
        },
      };
    }
  }

  // If using snapshots
  if (snapshotFrom[0]?.time && snapshotTo[0]?.time) {
    const currentFrom = snapshotFrom[0].time;
    const currentTo = snapshotTo[0].time;

    // Calculate duration between snapshots
    const durationMs = currentTo.getTime() - currentFrom.getTime();

    // Create a previous period of equal length
    return {
      createdAt: {
        $gte: new Date(currentFrom.getTime() - durationMs),
        $lt: currentFrom,
      },
    };
  }

  // For "all time" view, return a filter that will never match any records
  // This will ensure prevTotalViews and prevUniqueRecruiterViews are both 0,
  // making the difference exactly equal to the current values
  return { createdAt: { $lt: new Date(0) } }; // Date that's before all possible records
}
