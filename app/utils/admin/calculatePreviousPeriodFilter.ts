import type { AdminDateFilter, SnapshotWithTime } from "~/utils/admin/types";

function createPreviousPeriodFilter(currentFrom: Date, currentTo: Date) {
  const durationMs = currentTo.getTime() - currentFrom.getTime();

  return {
    createdAt: {
      $gte: new Date(currentFrom.getTime() - durationMs),
      $lt: currentFrom,
    },
  };
}

function getSnapshotWithTime(
  snapshot: SnapshotWithTime | SnapshotWithTime[] | null | undefined,
): SnapshotWithTime | null {
  const candidate = Array.isArray(snapshot) ? snapshot[0] : snapshot;
  return candidate?.time ? candidate : null;
}

export function calculatePreviousPeriodFilter(
  dateFilter: AdminDateFilter,
  snapshotFrom: SnapshotWithTime | SnapshotWithTime[] | null | undefined,
  snapshotTo: SnapshotWithTime | SnapshotWithTime[] | null | undefined,
) {
  const currentFrom = dateFilter.$gte;
  const currentTo = dateFilter.$lte;
  if (currentFrom && currentTo) {
    return createPreviousPeriodFilter(currentFrom, currentTo);
  }

  const fromSnapshot = getSnapshotWithTime(snapshotFrom);
  const toSnapshot = getSnapshotWithTime(snapshotTo);
  if (fromSnapshot && toSnapshot) {
    return createPreviousPeriodFilter(fromSnapshot.time, toSnapshot.time);
  }

  // If no baseline can be determined, return an empty previous period.
  return { createdAt: { $lt: new Date(0) } }; // Date that's before all possible records
}
