import { describe, it, expect } from "vitest";
import { isValidEmailFormat } from "./emailValidators";

describe("isValidEmailFormat", () => {
  // Covers the minimum shape the regex is designed to accept.
  describe("basic shape", () => {
    it("accepts local@domain.tld", () => {
      expect(isValidEmailFormat("a@b.com")).toBe(true);
    });

    it("rejects missing parts", () => {
      expect(isValidEmailFormat("ab.com")).toBe(false);
      expect(isValidEmailFormat("@b.com")).toBe(false);
      expect(isValidEmailFormat("a@b")).toBe(false);
      expect(isValidEmailFormat("a@.com")).toBe(false);
      expect(isValidEmailFormat("a@b.")).toBe(false);
    });
  });

  // Local-part patterns the current regex does not restrict.
  describe("local part", () => {
    it("accepts dots and plus addressing", () => {
      expect(isValidEmailFormat("john.doe+more@b.com")).toBe(true);
      expect(isValidEmailFormat("john..doe@b.com")).toBe(true);
    });

    it("accepts hyphens, underscores, and numbers", () => {
      expect(isValidEmailFormat("john_doe-123@example.com")).toBe(true);
    });

    it("rejects quoted local parts", () => {
      expect(isValidEmailFormat('"john"@example.com')).toBe(false);
      expect(isValidEmailFormat("'john'@example.com")).toBe(false);
    });
  });

  // Domain-related patterns that are valid under the simple regex.
  describe("domain part", () => {
    it("accepts subdomains", () => {
      expect(isValidEmailFormat("john@mail.sub.domain.co.uk")).toBe(true);
    });

    it("accepts long TLDs", () => {
      expect(isValidEmailFormat("user@example.technology")).toBe(true);
    });

    it("rejects whitespace", () => {
      expect(isValidEmailFormat("a@ b.com")).toBe(false);
      expect(isValidEmailFormat("a@b .com")).toBe(false);
    });
  });

  // Input hygiene checks to avoid empty or padded values.
  describe("empty or whitespace-only input", () => {
    it("rejects empty or padded values", () => {
      expect(isValidEmailFormat("")).toBe(false);
      expect(isValidEmailFormat(" a@b.com ")).toBe(false);
    });
  });
});
