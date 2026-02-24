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
  test("infers 7days preset from matching from/to", () => {
    const result = parse(presetQuery("7days"));

    expect(result.preset).toBe("7days");
    expect(result.uiLabel).toBe("Last 7 days");
    expect(result.dateFilter.$gte).toBeInstanceOf(Date);
    expect(result.dateFilter.$lte).toBeInstanceOf(Date);
  });

  test("infers 1month and 3months presets from matching from/to", () => {
    expect(parse(presetQuery("1month")).preset).toBe("1month");
    expect(parse(presetQuery("3months")).preset).toBe("3months");
  });

  test("handles custom range with normalized day boundaries", () => {
    const result = parse("from=2026-01-01&to=2026-02-01");

    expect(result.preset).toBe("custom");
    expect(result.dateFilter.$gte.getHours()).toBe(0);
    expect(result.dateFilter.$gte.getMinutes()).toBe(0);
    expect(result.dateFilter.$lte.getHours()).toBe(23);
    expect(result.dateFilter.$lte.getMinutes()).toBe(59);
  });

  test("defaults to 7days when no params are provided", () => {
    const result = parse();

    expect(result.preset).toBe("7days");
    expect(result.uiLabel).toBe("Last 7 days");
    expect(result.dateFilter.$gte).toBeInstanceOf(Date);
    expect(result.dateFilter.$lte).toBeInstanceOf(Date);
  });

  test("falls back safely to 7days for invalid inputs", () => {
    const invalidRange = parse("from=nope&to=nope");
    const legacyAllTime = parse("preset=alltime");

    expect(invalidRange.preset).toBe("7days");
    expect(legacyAllTime.preset).toBe("7days");
  });
});
