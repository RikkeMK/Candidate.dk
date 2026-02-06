import { describe, expect, test } from "vitest";
import {
  isProduction,
  isRequiredEnvPresent,
  isValidDatabaseUrl,
  isValidSessionSecret,
  isValidCloudinaryConfig,
} from "./envValidators";

describe("envValidators", () => {
  describe("environment type checking (isProduction)", () => {
    test("returns true when env is 'production'", () => {
      expect(isProduction("production")).toBe(true);
    });

    test("returns false when env is 'development'", () => {
      expect(isProduction("development")).toBe(false);
    });

    test("returns false when env is 'test'", () => {
      expect(isProduction("test")).toBe(false);
    });

    test("returns false when env is undefined", () => {
      expect(isProduction(undefined)).toBe(false);
    });

    test("returns false for other strings (e.g. staging)", () => {
      expect(isProduction("staging")).toBe(false);
      expect(isProduction("")).toBe(false);
      expect(isProduction("PRODUCTION")).toBe(false);
    });
  });

  describe("required env presence (isRequiredEnvPresent)", () => {
    test("returns true for non-empty string", () => {
      expect(isRequiredEnvPresent("value")).toBe(true);
      expect(isRequiredEnvPresent("x")).toBe(true);
    });

    test("returns false for undefined", () => {
      expect(isRequiredEnvPresent(undefined)).toBe(false);
    });

    test("returns false for empty string", () => {
      expect(isRequiredEnvPresent("")).toBe(false);
    });

    test("returns true for string with only internal spaces", () => {
      expect(isRequiredEnvPresent("  hello  ")).toBe(true);
    });

    test("returns false for whitespace-only string", () => {
      expect(isRequiredEnvPresent("   ")).toBe(false);
      expect(isRequiredEnvPresent("\t")).toBe(false);
      expect(isRequiredEnvPresent("\n")).toBe(false);
    });
  });

  describe("database URL validation (isValidDatabaseUrl)", () => {
    test("returns true for valid mongodb URL", () => {
      expect(
        isValidDatabaseUrl("mongodb://localhost:27017/mydb"),
      ).toBe(true);
      expect(
        isValidDatabaseUrl("mongodb://user:pass@host:27017/db"),
      ).toBe(true);
    });

    test("returns true for valid mongodb+srv URL", () => {
      expect(
        isValidDatabaseUrl("mongodb+srv://cluster.mongodb.net/mydb"),
      ).toBe(true);
    });

    test("returns false for undefined", () => {
      expect(isValidDatabaseUrl(undefined)).toBe(false);
    });

    test("returns false for empty or whitespace-only string", () => {
      expect(isValidDatabaseUrl("")).toBe(false);
      expect(isValidDatabaseUrl("   ")).toBe(false);
    });

    test("returns false for invalid URLs", () => {
      expect(isValidDatabaseUrl("not-a-url")).toBe(false);
      expect(isValidDatabaseUrl("http://localhost")).toBe(false);
      expect(isValidDatabaseUrl("https://example.com")).toBe(false);
      expect(isValidDatabaseUrl("mongodb://")).toBe(false);
    });

    test("returns false for malformed mongodb URL (no host)", () => {
      expect(isValidDatabaseUrl("mongodb://")).toBe(false);
    });
  });

  describe("session secret validation (isValidSessionSecret)", () => {
    test("returns true for secret with at least 32 characters", () => {
      expect(isValidSessionSecret("a".repeat(32))).toBe(true);
      expect(isValidSessionSecret("my-super-secret-key-at-least-32-chars")).toBe(
        true,
      );
    });

    test("returns false for undefined", () => {
      expect(isValidSessionSecret(undefined)).toBe(false);
    });

    test("returns false for string shorter than 32 characters", () => {
      expect(isValidSessionSecret("short")).toBe(false);
      expect(isValidSessionSecret("a".repeat(31))).toBe(false);
    });

    test("returns false for whitespace-only string", () => {
      expect(isValidSessionSecret("   ")).toBe(false);
      expect(isValidSessionSecret(" ".repeat(32))).toBe(false);
    });

    test("returns true when trimmed value meets length", () => {
      expect(isValidSessionSecret("  " + "a".repeat(32) + "  ")).toBe(true);
    });
  });

  describe("Cloudinary config validation (isValidCloudinaryConfig)", () => {
    test("returns true for valid cloudinary:// URL with credentials", () => {
      expect(
        isValidCloudinaryConfig(
          "cloudinary://671481237757527:secret@do9tuulrz",
        ),
      ).toBe(true);
    });

    test("returns true for valid cloudinary:// URL with cloud name only", () => {
      expect(isValidCloudinaryConfig("cloudinary://my-cloud-name")).toBe(true);
    });

    test("returns false for undefined or empty", () => {
      expect(isValidCloudinaryConfig(undefined)).toBe(false);
      expect(isValidCloudinaryConfig("")).toBe(false);
      expect(isValidCloudinaryConfig("   ")).toBe(false);
    });

    test("returns false for wrong protocol", () => {
      expect(isValidCloudinaryConfig("https://cloudinary.com")).toBe(false);
      expect(isValidCloudinaryConfig("http://api_key:secret@cloud")).toBe(
        false,
      );
    });

    test("returns false for malformed URL", () => {
      expect(isValidCloudinaryConfig("cloudinary://")).toBe(false);
      expect(isValidCloudinaryConfig("not-a-url")).toBe(false);
    });
  });

  describe("edge cases", () => {
    test("isRequiredEnvPresent: whitespace-only strings", () => {
      expect(isRequiredEnvPresent(" ")).toBe(false);
      expect(isRequiredEnvPresent("  \t\n  ")).toBe(false);
    });

    test("isRequiredEnvPresent: very long values", () => {
      const long = "a".repeat(100_000);
      expect(isRequiredEnvPresent(long)).toBe(true);
    });

    test("isValidDatabaseUrl: whitespace-only string", () => {
      expect(isValidDatabaseUrl("   ")).toBe(false);
    });

    test("isValidDatabaseUrl: URL with leading/trailing whitespace", () => {
      expect(
        isValidDatabaseUrl("  mongodb://localhost:27017/db  "),
      ).toBe(true);
    });

    test("isValidDatabaseUrl: very long URL", () => {
      const longPath = "mongodb://localhost/" + "a".repeat(10_000);
      expect(isValidDatabaseUrl(longPath)).toBe(true);
    });
  });
});
