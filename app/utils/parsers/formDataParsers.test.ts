/**
 * Unit tests for FormData parser utility functions.
 *
 * These parsers safely extract and convert values from FormData objects,
 * handling missing keys, invalid types, and edge cases gracefully.
 */

import { describe, expect, test } from "vitest";
import {
  getStringFromFormData,
  getBooleanFromFormData,
  getNumberFromFormData,
  getStringArrayFromFormData,
} from "./formDataParsers";

/* ==========================================================================
   getStringFromFormData
   Extracts a trimmed string value from FormData with optional default.
   ========================================================================== */

describe("getStringFromFormData", () => {
  // Valid input tests
  test("returns string value from FormData", () => {
    const formData = new FormData();
    formData.set("name", "John Doe");
    expect(getStringFromFormData(formData, "name")).toBe("John Doe");
  });

  test("trims whitespace from value", () => {
    const formData = new FormData();
    formData.set("name", "  John Doe  ");
    expect(getStringFromFormData(formData, "name")).toBe("John Doe");
  });

  // Missing key tests
  test("returns default value for missing key", () => {
    const formData = new FormData();
    expect(getStringFromFormData(formData, "missing")).toBe("");
    expect(getStringFromFormData(formData, "missing", "default")).toBe(
      "default"
    );
  });

  // Edge cases: empty strings
  test("returns empty string for empty value with no default", () => {
    const formData = new FormData();
    formData.set("empty", "");
    expect(getStringFromFormData(formData, "empty")).toBe("");
  });

  test("returns default for empty string value", () => {
    const formData = new FormData();
    formData.set("empty", "");
    expect(getStringFromFormData(formData, "empty", "fallback")).toBe(
      "fallback"
    );
  });
});

/* ==========================================================================
   getBooleanFromFormData
   Parses boolean values from FormData. Recognizes "true", "1", "on" as true.
   Case-insensitive and trims whitespace.
   ========================================================================== */

describe("getBooleanFromFormData", () => {
  // Truthy value tests
  test("returns true for 'true' string", () => {
    const formData = new FormData();
    formData.set("active", "true");
    expect(getBooleanFromFormData(formData, "active")).toBe(true);
  });

  test("returns true for 'TRUE' string (case insensitive)", () => {
    const formData = new FormData();
    formData.set("active", "TRUE");
    expect(getBooleanFromFormData(formData, "active")).toBe(true);
  });

  test("returns true for '1' string", () => {
    const formData = new FormData();
    formData.set("active", "1");
    expect(getBooleanFromFormData(formData, "active")).toBe(true);
  });

  test("returns true for 'on' string (checkbox value)", () => {
    const formData = new FormData();
    formData.set("active", "on");
    expect(getBooleanFromFormData(formData, "active")).toBe(true);
  });

  // Falsy value tests
  test("returns false for 'false' string", () => {
    const formData = new FormData();
    formData.set("active", "false");
    expect(getBooleanFromFormData(formData, "active")).toBe(false);
  });

  test("returns false for '0' string", () => {
    const formData = new FormData();
    formData.set("active", "0");
    expect(getBooleanFromFormData(formData, "active")).toBe(false);
  });

  test("returns false for any other string", () => {
    const formData = new FormData();
    formData.set("active", "yes");
    expect(getBooleanFromFormData(formData, "active")).toBe(false);
  });

  // Missing key tests
  test("returns default value for missing key", () => {
    const formData = new FormData();
    expect(getBooleanFromFormData(formData, "missing")).toBe(false);
    expect(getBooleanFromFormData(formData, "missing", true)).toBe(true);
  });

  // Edge cases: whitespace handling
  test("handles whitespace in value", () => {
    const formData = new FormData();
    formData.set("active", "  true  ");
    expect(getBooleanFromFormData(formData, "active")).toBe(true);
  });
});

/* ==========================================================================
   getNumberFromFormData
   Parses numeric values from FormData. Supports integers, floats, negatives,
   and scientific notation. Returns default for NaN results.
   ========================================================================== */

describe("getNumberFromFormData", () => {
  // Valid number tests
  test("returns number value from FormData", () => {
    const formData = new FormData();
    formData.set("age", "25");
    expect(getNumberFromFormData(formData, "age")).toBe(25);
  });

  test("returns float value correctly", () => {
    const formData = new FormData();
    formData.set("price", "19.99");
    expect(getNumberFromFormData(formData, "price")).toBe(19.99);
  });

  test("returns negative number correctly", () => {
    const formData = new FormData();
    formData.set("temp", "-10");
    expect(getNumberFromFormData(formData, "temp")).toBe(-10);
  });

  // Edge case: empty string parses to 0
  test("returns 0 for empty string", () => {
    const formData = new FormData();
    formData.set("count", "");
    expect(getNumberFromFormData(formData, "count")).toBe(0);
  });

  // Missing key tests
  test("returns default value for missing key", () => {
    const formData = new FormData();
    expect(getNumberFromFormData(formData, "missing")).toBe(0);
    expect(getNumberFromFormData(formData, "missing", 42)).toBe(42);
  });

  // Invalid type tests - non-numeric strings
  test("returns default value for non-numeric string", () => {
    const formData = new FormData();
    formData.set("age", "abc");
    expect(getNumberFromFormData(formData, "age")).toBe(0);
    expect(getNumberFromFormData(formData, "age", 18)).toBe(18);
  });

  test("returns default value for mixed string", () => {
    const formData = new FormData();
    formData.set("age", "25abc");
    expect(getNumberFromFormData(formData, "age", 0)).toBe(0);
  });

  // Special number formats
  test("handles scientific notation", () => {
    const formData = new FormData();
    formData.set("value", "1e5");
    expect(getNumberFromFormData(formData, "value")).toBe(100000);
  });
});

/* ==========================================================================
   getStringArrayFromFormData
   Extracts all values for a key as a string array using FormData.getAll().
   Trims whitespace and filters out empty values.
   ========================================================================== */

describe("getStringArrayFromFormData", () => {
  // Valid array tests - multiple values with same key
  test("returns array of values for repeated keys", () => {
    const formData = new FormData();
    formData.append("tags", "javascript");
    formData.append("tags", "typescript");
    formData.append("tags", "react");
    expect(getStringArrayFromFormData(formData, "tags")).toEqual([
      "javascript",
      "typescript",
      "react",
    ]);
  });

  test("returns single value as array", () => {
    const formData = new FormData();
    formData.set("tags", "javascript");
    expect(getStringArrayFromFormData(formData, "tags")).toEqual(["javascript"]);
  });

  // Missing key tests
  test("returns empty array for missing key", () => {
    const formData = new FormData();
    expect(getStringArrayFromFormData(formData, "missing")).toEqual([]);
  });

  // Edge cases: whitespace and empty values
  test("trims whitespace from values", () => {
    const formData = new FormData();
    formData.append("tags", "  javascript  ");
    formData.append("tags", "  typescript  ");
    expect(getStringArrayFromFormData(formData, "tags")).toEqual([
      "javascript",
      "typescript",
    ]);
  });

  test("filters out empty strings", () => {
    const formData = new FormData();
    formData.append("tags", "javascript");
    formData.append("tags", "");
    formData.append("tags", "typescript");
    formData.append("tags", "   ");
    expect(getStringArrayFromFormData(formData, "tags")).toEqual([
      "javascript",
      "typescript",
    ]);
  });
});
