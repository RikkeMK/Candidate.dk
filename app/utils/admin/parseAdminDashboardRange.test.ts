import { describe, expect, test } from "vitest";

import {
  getAdminPresetDateRange,
  parseAdminDashboardRangeFromSearchParams,
} from "./parseAdminDashboardRange";

const FIXED_NOW = new Date("2026-02-24T12:00:00.000Z");

function parse(query = "") {
  const searchParams = new URLSearchParams(query);
  return parseAdminDashboardRangeFromSearchParams(searchParams, FIXED_NOW);
}

function presetQuery(preset: "7days" | "1month" | "3months") {
  const range = getAdminPresetDateRange(preset, FIXED_NOW);
  const from = range.from.toISOString().slice(0, 10);
  const to = range.to.toISOString().slice(0, 10);
  return `from=${from}&to=${to}`;
}

describe("parseAdminDashboardRangeFromSearchParams", () => {
  test.each([
    ["7days", "Last 7 days"],
    ["1month", "Last month"],
    ["3months", "Last 3 months"],
  ] as const)(
    "reads %s preset from matching from/to and returns the right label",
    (preset, label) => {
      const result = parse(presetQuery(preset));

      expect(result.preset).toBe(preset);
      expect(result.uiLabel).toBe(label);
      expect(result.dateFilter.$gte).toBeInstanceOf(Date);
      expect(result.dateFilter.$lte).toBeInstanceOf(Date);
    },
  );

  test("handles a custom range and normalizes day boundaries", () => {
    const result = parse("from=2026-01-01&to=2026-02-01");

    expect(result.preset).toBe("custom");
    expect(result.fromDate.getFullYear()).toBe(2026);
    expect(result.fromDate.getMonth()).toBe(0);
    expect(result.fromDate.getDate()).toBe(1);
    expect(result.toDate.getFullYear()).toBe(2026);
    expect(result.toDate.getMonth()).toBe(1);
    expect(result.toDate.getDate()).toBe(1);
    expect(result.dateFilter.$gte.getHours()).toBe(0);
    expect(result.dateFilter.$gte.getMinutes()).toBe(0);
    expect(result.dateFilter.$lte.getHours()).toBe(23);
    expect(result.dateFilter.$lte.getMinutes()).toBe(59);
    expect(result.dateFilter.$lte.getSeconds()).toBe(59);
    expect(result.dateFilter.$lte.getMilliseconds()).toBe(999);
  });

  test("defaults to 7days when no query params are provided", () => {
    const result = parse();

    expect(result.preset).toBe("7days");
    expect(result.uiLabel).toBe("Last 7 days");
    expect(result.dateFilter.$gte).toBeInstanceOf(Date);
    expect(result.dateFilter.$lte).toBeInstanceOf(Date);
  });

  test("falls back to 7days for invalid inputs", () => {
    const invalidRange = parse("from=nope&to=nope");
    const partiallyInvalidRange = parse("from=2026-01-01&to=nope");
    const legacyAllTime = parse("preset=alltime");

    expect(invalidRange.preset).toBe("7days");
    expect(partiallyInvalidRange.preset).toBe("7days");
    expect(legacyAllTime.preset).toBe("7days");
  });

  test("treats reversed from/to dates as a custom range", () => {
    const result = parse("from=2026-02-10&to=2026-02-01");

    expect(result.preset).toBe("custom");
    expect(result.fromDate.getFullYear()).toBe(2026);
    expect(result.fromDate.getMonth()).toBe(1);
    expect(result.fromDate.getDate()).toBe(10);
    expect(result.toDate.getFullYear()).toBe(2026);
    expect(result.toDate.getMonth()).toBe(1);
    expect(result.toDate.getDate()).toBe(1);
  });

});
