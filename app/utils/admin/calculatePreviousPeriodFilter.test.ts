import { describe, expect, test } from "vitest";

import { calculatePreviousPeriodFilter } from "./calculatePreviousPeriodFilter";

describe("calculatePreviousPeriodFilter", () => {
  test("uses the current date filter and keeps the same duration", () => {
    const currentFrom = new Date("2026-02-10T00:00:00.000Z");
    const currentTo = new Date("2026-02-20T23:59:59.999Z");

    const result = calculatePreviousPeriodFilter(
      { $gte: currentFrom, $lte: currentTo },
      { time: new Date("2026-01-01T00:00:00.000Z") },
      { time: new Date("2026-02-01T00:00:00.000Z") },
    );
    const createdAt = result.createdAt as { $gte: Date; $lt: Date };

    expect(createdAt.$lt.getTime()).toBe(currentFrom.getTime());
    expect(createdAt.$gte).toBeInstanceOf(Date);
    const previousFrom = createdAt.$gte;
    const previousToExclusive = createdAt.$lt;
    const currentDuration = currentTo.getTime() - currentFrom.getTime();
    const previousDuration =
      previousToExclusive.getTime() - previousFrom.getTime();

    expect(previousDuration).toBe(currentDuration);
  });

  test("uses snapshot times when the date filter is missing", () => {
    const snapshotFrom = { time: new Date("2026-01-20T08:00:00.000Z") };
    const snapshotTo = { time: new Date("2026-02-20T08:00:00.000Z") };

    const result = calculatePreviousPeriodFilter({}, snapshotFrom, snapshotTo);
    const createdAt = result.createdAt as { $gte: Date; $lt: Date };

    expect(createdAt.$lt.getTime()).toBe(snapshotFrom.time.getTime());
    expect(createdAt.$gte).toBeInstanceOf(Date);
  });

  test("uses the first item when snapshots are passed as arrays", () => {
    const firstFrom = { time: new Date("2026-01-10T00:00:00.000Z") };
    const secondFrom = { time: new Date("2026-01-11T00:00:00.000Z") };
    const firstTo = { time: new Date("2026-02-10T00:00:00.000Z") };
    const secondTo = { time: new Date("2026-02-11T00:00:00.000Z") };

    const result = calculatePreviousPeriodFilter(
      {},
      [firstFrom, secondFrom],
      [firstTo, secondTo],
    );
    const createdAt = result.createdAt as { $gte: Date; $lt: Date };

    expect(createdAt.$lt.getTime()).toBe(firstFrom.time.getTime());

    const duration = firstTo.time.getTime() - firstFrom.time.getTime();
    expect(createdAt.$gte.getTime()).toBe(firstFrom.time.getTime() - duration);
  });

  test("returns an empty fallback period when no inputs are available", () => {
    const result = calculatePreviousPeriodFilter({}, null, undefined);

    expect(result.createdAt.$lt).toBeInstanceOf(Date);
    expect(result.createdAt.$lt?.getTime()).toBe(new Date(0).getTime());
    expect(result.createdAt).not.toHaveProperty("$gte");
  });
});
