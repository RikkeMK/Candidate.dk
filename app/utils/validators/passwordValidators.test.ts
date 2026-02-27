import { describe, expect, test } from "vitest";

import {
  getPasswordStrength,
  hasLowercase,
  hasMinimumLength,
  hasNumbers,
  hasSpecialCharacters,
  hasUppercase,
} from "./passwordValidators";

describe("Test passwordValidators functions", () => {
  describe("hasMinimumLength", () => {
    test("returns true when password meets default length of 8", () => {
      expect(hasMinimumLength("12345678")).toBe(true);
    });

    test("returns false when password is shorter than default length of 8", () => {
      expect(hasMinimumLength("1234567")).toBe(false);
    });
  });

  describe("hasUppercase", () => {
    test("returns true when password contains uppercase letters", () => {
      expect(hasUppercase("Hello")).toBe(true);
    });

    test("returns false when password has no uppercase letters", () => {
      expect(hasUppercase("hello")).toBe(false);
    });
  });

  describe("hasLowercase", () => {
    test("returns true when password contains lowercase letters", () => {
      expect(hasLowercase("Hello")).toBe(true);
      expect(hasLowercase("HeLLo")).toBe(true);
      expect(hasLowercase("abc")).toBe(true);
    });

    test("returns false when password has no lowercase letters", () => {
      expect(hasLowercase("HELLO")).toBe(false);
    });
  });

  describe("hasNumbers", () => {
    test("returns true when password contains numbers", () => {
      expect(hasNumbers("abc1")).toBe(true);
    });

    test("returns false when password has no numbers", () => {
      expect(hasNumbers("abc")).toBe(false);
    });
  });

  describe("hasSpecialCharacters", () => {
    test("returns true when password contains special characters", () => {
      expect(hasSpecialCharacters("abc!")).toBe(true);
    });

    test("returns false when password has no special characters", () => {
      expect(hasSpecialCharacters("abc")).toBe(false);
    });
  });

  describe("getPasswordStrength", () => {
    test("returns unacceptable for empty or too-short passwords", () => {
      expect(getPasswordStrength("")).toBe("unacceptable");
      expect(getPasswordStrength("short1!")).toBe("unacceptable");
    });

    test("returns weak for passwords that pass only two checks", () => {
      expect(getPasswordStrength("abcdefgh")).toBe("weak");
    });

    test("returns medium for passwords that pass three or four checks", () => {
      expect(getPasswordStrength("abc12345")).toBe("medium");
      expect(getPasswordStrength("Abc12345")).toBe("medium");
    });

    test("returns strong for passwords that pass all checks", () => {
      expect(getPasswordStrength("Abc12345!")).toBe("strong");
    });

    test("handles very long passwords", () => {
      const longPassword = "A".repeat(40) + "a1!";
      expect(getPasswordStrength(longPassword)).toBe("strong");
    });
  });
});
