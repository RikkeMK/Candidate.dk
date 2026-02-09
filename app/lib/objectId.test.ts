/**
 * Tests for ObjectId conversion utilities.
 *
 * These tests cover various MongoDB ObjectId serialization formats
 * that occur during network transport, driver serialization, and
 * different JavaScript runtime environments.
 */

import { describe, expect, test } from "vitest";
import {
  objectIdToString,
  bufferToHexString,
  arrayLikeToHexString,
  tryDirectConversion,
} from "./objectId";

// =============================================================================
// tryDirectConversion
// Tests for quick conversion of simple ObjectId cases
// =============================================================================

describe("tryDirectConversion", () => {
  // String passthrough
  test("returns string as-is", () => {
    expect(tryDirectConversion("64f639b5d73a9acb154542fe")).toBe(
      "64f639b5d73a9acb154542fe"
    );
  });

  test("returns empty string as-is", () => {
    expect(tryDirectConversion("")).toBe("");
  });

  // Null/undefined handling
  test("returns empty string for null", () => {
    expect(tryDirectConversion(null)).toBe("");
  });

  test("returns empty string for undefined", () => {
    expect(tryDirectConversion(undefined)).toBe("");
  });

  // Native BSON ObjectId
  test("converts BSON ObjectId with _bsontype", () => {
    const bsonObjectId = {
      _bsontype: "ObjectId",
      toString: () => "64f639b5d73a9acb154542fe",
    };
    expect(tryDirectConversion(bsonObjectId)).toBe("64f639b5d73a9acb154542fe");
  });

  // Returns undefined for formats that need further processing
  test("returns undefined for object without _bsontype", () => {
    expect(tryDirectConversion({ toString: () => "test" })).toBeUndefined();
  });

  test("returns undefined for buffer format", () => {
    expect(tryDirectConversion({ buffer: { "0": 100 } })).toBeUndefined();
  });

  test("returns undefined for id property format", () => {
    expect(
      tryDirectConversion({ id: new Uint8Array([100]) })
    ).toBeUndefined();
  });

  test("returns undefined for number", () => {
    expect(tryDirectConversion(12345)).toBeUndefined();
  });

  test("returns undefined for boolean", () => {
    expect(tryDirectConversion(true)).toBeUndefined();
  });
});

// =============================================================================
// BASIC TYPE HANDLING
// Tests for the primary input types: string, ObjectId objects, null, undefined
// =============================================================================

describe("objectIdToString - basic types", () => {
  // String passthrough - already in hex format
  test("handles string input", () => {
    expect(objectIdToString("64f639b5d73a9acb154542fe")).toBe(
      "64f639b5d73a9acb154542fe"
    );
  });

  // Native BSON ObjectId from MongoDB driver
  test("handles ObjectId object with _bsontype", () => {
    const objectId = {
      _bsontype: "ObjectId",
      toString: () => "64f639b5d73a9acb154542fe",
    };
    expect(objectIdToString(objectId)).toBe("64f639b5d73a9acb154542fe");
  });

  // Null/undefined should return empty string, not throw
  test("handles null", () => {
    expect(objectIdToString(null)).toBe("");
  });

  test("handles undefined", () => {
    expect(objectIdToString(undefined)).toBe("");
  });
});

// =============================================================================
// FORMAT VALIDATION
// Tests that invalid formats are rejected and valid formats are accepted
// =============================================================================

describe("objectIdToString - format validation", () => {
  // Invalid formats should throw descriptive errors
  test("throws error for invalid object format", () => {
    expect(() => objectIdToString({ invalid: "format" })).toThrow(
      "Unknown ObjectId format"
    );
  });

  test("throws error for number input", () => {
    expect(() => objectIdToString(12345)).toThrow("Unknown ObjectId format");
  });

  test("throws error for boolean input", () => {
    expect(() => objectIdToString(true)).toThrow("Unknown ObjectId format");
  });

  test("throws error for empty object", () => {
    expect(() => objectIdToString({})).toThrow("Unknown ObjectId format");
  });

  // Valid network-serialized formats should be accepted
  test("accepts valid buffer format", () => {
    const validBuffer = {
      buffer: { "0": 100, "1": 246, "2": 57 },
    };
    expect(() => objectIdToString(validBuffer)).not.toThrow();
  });

  test("accepts valid id property format", () => {
    const validId = {
      id: new Uint8Array([100, 246, 57]),
    };
    expect(() => objectIdToString(validId)).not.toThrow();
  });
});

// =============================================================================
// ARRAY-LIKE CONVERSIONS
// Tests for different typed array formats that may contain ObjectId bytes
// =============================================================================

describe("arrayLikeToHexString - mixed types", () => {
  // Standard Uint8Array - most common format
  test("converts Uint8Array", () => {
    const uint8 = new Uint8Array([100, 246, 57]);
    expect(arrayLikeToHexString(uint8)).toBe("64f639");
  });

  // Plain JavaScript array
  test("converts regular number array", () => {
    const arr = [100, 246, 57];
    expect(arrayLikeToHexString(arr)).toBe("64f639");
  });

  // Int8Array preserves signed values in conversion
  test("converts Int8Array (signed values stay signed)", () => {
    const int8 = new Int8Array([100, 57, 15]);
    expect(arrayLikeToHexString(int8)).toBe("64390f");
  });

  // Uint16Array values are converted per-element
  test("converts Uint16Array (truncates to byte)", () => {
    const uint16 = new Uint16Array([100, 246, 57]);
    expect(arrayLikeToHexString(uint16)).toBe("64f639");
  });
});

// =============================================================================
// EDGE CASES
// Tests for boundary conditions: empty inputs, zeros, single bytes, padding
// =============================================================================

describe("edge cases", () => {
  // Empty inputs should return empty string
  test("handles empty array", () => {
    expect(arrayLikeToHexString([])).toBe("");
  });

  test("handles empty Uint8Array", () => {
    expect(arrayLikeToHexString(new Uint8Array([]))).toBe("");
  });

  test("handles empty buffer object", () => {
    expect(bufferToHexString({})).toBe("");
  });

  // Zero bytes should be preserved (not stripped)
  test("handles array with zeros", () => {
    expect(arrayLikeToHexString([0, 0, 0])).toBe("000000");
  });

  test("handles buffer with zeros", () => {
    expect(bufferToHexString({ "0": 0, "1": 0, "2": 0 })).toBe("000000");
  });

  // Single byte conversion
  test("handles single byte array", () => {
    expect(arrayLikeToHexString([255])).toBe("ff");
  });

  test("handles single byte buffer", () => {
    expect(bufferToHexString({ "0": 255 })).toBe("ff");
  });

  // Hex values < 16 must be zero-padded (e.g., 1 -> "01", not "1")
  test("pads single-digit hex values correctly", () => {
    expect(arrayLikeToHexString([0, 1, 15])).toBe("00010f");
  });
});
