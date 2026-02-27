import mongoose from "mongoose";
import { beforeEach, describe, expect, test, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  requireCandidate: vi.fn(),
  updateOne: vi.fn(),
  findOne: vi.fn(),
}));

// Mock route dependencies so action() can be tested as a pure unit.
vi.mock("~/services/auth.server", () => ({
  requireCandidate: mocks.requireCandidate,
}));

vi.mock("~/db/models/Candidate", () => ({
  default: {
    updateOne: mocks.updateOne,
    findOne: mocks.findOne,
  },
}));

import {
  action,
  getInitialDateRange,
  getInternshipRangeErrorMessage,
  getSubmittedDateRange,
  parseOptionalDate,
  parseTimestampToDate,
} from "./edit-internship-period";

type ActionErrorData = {
  errors?: {
    internshipRange?: { message: string };
  };
};

type DataWithResponseInitLike<T> = {
  type: "DataWithResponseInit";
  data: T;
  init?: ResponseInit;
};

function createPostRequest(fields: Record<string, string>) {
  const formData = new FormData();

  for (const [key, value] of Object.entries(fields)) {
    formData.set(key, value);
  }

  // Unit tests only need a valid absolute URL; no server is contacted.
  return new Request("https://example.test/my-profile/edit-internship-period", {
    method: "POST",
    body: formData,
  });
}

function asDataResult<T>(value: unknown): DataWithResponseInitLike<T> {
  return value as DataWithResponseInitLike<T>;
}

describe("edit-internship-period helpers", () => {
  // These tests protect the date conversion helpers used by the route UI.
  test("parseOptionalDate returns undefined for empty or invalid values", () => {
    expect(parseOptionalDate(undefined)).toBeUndefined();
    expect(parseOptionalDate(null)).toBeUndefined();
    expect(parseOptionalDate("not-a-date")).toBeUndefined();
  });

  test("parseOptionalDate normalizes valid input to UTC midnight", () => {
    const parsed = parseOptionalDate("2026-02-24T15:43:12.000Z");

    expect(parsed).toBeInstanceOf(Date);
    expect(parsed?.toISOString()).toBe("2026-02-24T00:00:00.000Z");
  });

  test("getInitialDateRange requires both dates", () => {
    expect(getInitialDateRange("2026-01-01", null)).toBeUndefined();
    expect(getInitialDateRange(null, "2026-01-31")).toBeUndefined();
    expect(getInitialDateRange(null, null)).toBeUndefined();
  });

  test("getInitialDateRange returns normalized from/to dates", () => {
    const range = getInitialDateRange(
      "2026-01-15T16:00:00.000Z",
      "2026-02-01T10:00:00.000Z",
    );

    expect(range?.from?.toISOString()).toBe("2026-01-15T00:00:00.000Z");
    expect(range?.to?.toISOString()).toBe("2026-02-01T00:00:00.000Z");
  });

  test("parseTimestampToDate returns null for empty/non-numeric and Date for valid input", () => {
    expect(parseTimestampToDate("")).toBeNull();
    expect(parseTimestampToDate("abc")).toBeNull();

    const timestamp = Date.UTC(2026, 1, 24, 0, 0, 0, 0);
    const parsed = parseTimestampToDate(String(timestamp));
    expect(parsed).toBeInstanceOf(Date);
    expect(parsed?.getTime()).toBe(timestamp);
  });

  test("getSubmittedDateRange returns empty fields when internship is disabled", () => {
    expect(getSubmittedDateRange(true, undefined)).toEqual({
      start: "",
      end: "",
    });
    expect(getSubmittedDateRange(false, undefined)).toEqual({
      start: "",
      end: "",
    });
  });

  test("getSubmittedDateRange normalizes selected dates to UTC midnight", () => {
    const result = getSubmittedDateRange(true, {
      from: new Date(2026, 1, 10, 15, 30, 0, 0),
      to: new Date(2026, 1, 20, 8, 45, 0, 0),
    });

    expect(result).toEqual({
      start: String(Date.UTC(2026, 1, 10, 0, 0, 0, 0)),
      end: String(Date.UTC(2026, 1, 20, 0, 0, 0, 0)),
    });
  });

  test("getSubmittedDateRange keeps partial ranges as empty strings for missing side", () => {
    const onlyFrom = getSubmittedDateRange(true, {
      from: new Date(2026, 1, 10),
      to: undefined,
    });

    expect(onlyFrom).toEqual({
      start: String(Date.UTC(2026, 1, 10, 0, 0, 0, 0)),
      end: "",
    });
  });

  test("getInternshipRangeErrorMessage extracts nested error message", () => {
    expect(
      getInternshipRangeErrorMessage({
        errors: {
          internshipRange: {
            message: "Please choose a start and end date for internship.",
          },
        },
      }),
    ).toBe("Please choose a start and end date for internship.");

    expect(getInternshipRangeErrorMessage(undefined)).toBeUndefined();
  });
});

describe("edit-internship-period action", () => {
  beforeEach(() => {
    // Default to an authenticated candidate and a successful DB update.
    vi.clearAllMocks();
    mocks.requireCandidate.mockResolvedValue({ _id: "candidate-user-id" });
    mocks.updateOne.mockResolvedValue({ acknowledged: true, modifiedCount: 1 });
  });

  test("returns 400 when internship is enabled but dates are missing", async () => {
    const request = createPostRequest({
      internship: "on",
      start: "",
      end: "",
      partTime: "on",
    });

    const result = await action({ request } as never);
    const dataResult = asDataResult<ActionErrorData>(result);

    expect(dataResult.type).toBe("DataWithResponseInit");
    expect(dataResult.init?.status).toBe(400);
    expect(dataResult.data.errors?.internshipRange?.message).toBe(
      "Please choose a start and end date for internship.",
    );
    expect(mocks.updateOne).not.toHaveBeenCalled();
  });

  test("returns 400 when internship start date is after end date", async () => {
    const request = createPostRequest({
      internship: "on",
      start: String(Date.UTC(2026, 2, 1)),
      end: String(Date.UTC(2026, 1, 1)),
    });

    const result = await action({ request } as never);
    const dataResult = asDataResult<ActionErrorData>(result);

    expect(dataResult.type).toBe("DataWithResponseInit");
    expect(dataResult.init?.status).toBe(400);
    expect(dataResult.data.errors?.internshipRange?.message).toBe(
      "Internship start date must be before or the same as the end date.",
    );
    expect(mocks.updateOne).not.toHaveBeenCalled();
  });

  test("persists internship and job preference selections and redirects", async () => {
    const start = Date.UTC(2026, 1, 10);
    const end = Date.UTC(2026, 2, 21);
    const request = createPostRequest({
      internship: "on",
      partTime: "on",
      fullTime: "on",
      start: String(start),
      end: String(end),
    });

    const result = await action({ request } as never);

    expect(result).toBeInstanceOf(Response);
    const response = result as Response;
    expect(response.status).toBe(302);
    expect(response.headers.get("Location")).toBe("/my-profile");

    // Assert the exact update shape to catch field name regressions.
    expect(mocks.updateOne).toHaveBeenCalledTimes(1);
    expect(mocks.updateOne).toHaveBeenCalledWith(
      { userId: "candidate-user-id" },
      {
        $set: {
          "partTime.searching": true,
          "fullTime.searching": true,
          "internship.searching": true,
          "internship.start": new Date(start),
          "internship.end": new Date(end),
        },
      },
    );
  });

  test("clears internship dates when internship is disabled while preserving other toggles", async () => {
    const request = createPostRequest({
      partTime: "on",
      fullTime: "",
      start: String(Date.UTC(2026, 1, 10)),
      end: String(Date.UTC(2026, 2, 21)),
    });

    const result = await action({ request } as never);

    expect(result).toBeInstanceOf(Response);
    expect(mocks.updateOne).toHaveBeenCalledWith(
      { userId: "candidate-user-id" },
      {
        $set: {
          "partTime.searching": true,
          "fullTime.searching": false,
          "internship.searching": false,
          "internship.start": null,
          "internship.end": null,
        },
      },
    );
  });

  test("returns 400 data when Candidate.updateOne throws a mongoose validation error", async () => {
    const validationError = new mongoose.Error.ValidationError();
    validationError.errors = {
      internship: new mongoose.Error.ValidatorError({
        path: "internship",
        message: "Validation failed",
      }),
    };
    mocks.updateOne.mockRejectedValueOnce(validationError);
    // Silence expected logging from the route error handler for this test only.
    const consoleSpy = vi.spyOn(console, "log").mockImplementation(() => {});

    const request = createPostRequest({
      internship: "on",
      start: String(Date.UTC(2026, 1, 10)),
      end: String(Date.UTC(2026, 1, 20)),
    });

    const result = await action({ request } as never);
    const dataResult = asDataResult<{ errors: Record<string, unknown> }>(
      result,
    );

    expect(dataResult.type).toBe("DataWithResponseInit");
    expect(dataResult.init?.status).toBe(400);
    expect(dataResult.data.errors).toHaveProperty("internship");

    consoleSpy.mockRestore();
  });
});
