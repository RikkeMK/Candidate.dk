import { describe, it, expect } from "vitest";
import {
  validateRequiredFields,
  validatePassword,
  validateRecruiterFields,
} from "./signupValidators";

describe("validateRequiredFields", () => {
  it("does not throw when required fields are present", () => {
    expect(() =>
      validateRequiredFields({
        email: "test@example.com",
        password: "Password123",
        confirmPassword: "Password123",
        firstName: "Test",
        lastName: "User",
      }),
    ).not.toThrow();
  });

  it("throws error when a required field is missing", () => {
    expect(() =>
      validateRequiredFields({
        email: "test@example.com",
        password: "Password123",
        confirmPassword: "Password123",
        firstName: "Test",
      }),
    ).toThrow("Please fill out all fields");
  });

  it("treats empty strings as missing", () => {
    expect(() =>
      validateRequiredFields({
        email: "",
        password: "Password123",
        confirmPassword: "Password123",
        firstName: "Test",
        lastName: "User",
      }),
    ).toThrow("Please fill out all fields");
  });

  it("does not trim whitespace-only strings (edge case)", () => {
    expect(() =>
      validateRequiredFields({
        email: "   ",
        password: "Password123",
        confirmPassword: "Password123",
        firstName: "Test",
        lastName: "User",
      }),
    ).not.toThrow();
  });

  it("throws for undefined or null values", () => {
    expect(() =>
      validateRequiredFields({
        email: undefined,
        password: "Password123",
        confirmPassword: "Password123",
        firstName: "Test",
        lastName: "User",
      }),
    ).toThrow("Please fill out all fields");

    expect(() =>
      validateRequiredFields({
        email: null as unknown as string,
        password: "Password123",
        confirmPassword: "Password123",
        firstName: "Test",
        lastName: "User",
      }),
    ).toThrow("Please fill out all fields");
  });
});

describe("validatePassword", () => {
  it("returns null when passwords match", () => {
    const result = validatePassword({
      password: "Password123",
      confirmPassword: "Password123",
    });

    expect(result).toBeNull();
  });

  it("throws error when passwords do not match", () => {
    expect(() =>
      validatePassword({
        password: "Password123",
        confirmPassword: "Password124",
      }),
    ).toThrow("Passwords do not match");
  });

  it("throws error when password mismatch (undefined vs empty)", () => {
    expect(() =>
      validatePassword({
        password: undefined,
        confirmPassword: "",
      }),
    ).toThrow("Passwords do not match");
  });
});

describe("validateRecruiterFields", () => {
  it("returns null for non-recruiter role", () => {
    const result = validateRecruiterFields({
      role: "candidate",
    });

    expect(result).toBeNull();
  });

  it("returns error when recruiter fields are missing", () => {
    expect(() =>
      validateRecruiterFields({
        role: "recruiter",
        companyName: "Company",
        city: "City",
        street: "Street",
      }),
    ).toThrow("Please fill out all fields");
  });

  it("returns null when recruiter fields are complete", () => {
    const result = validateRecruiterFields({
      role: "recruiter",
      companyName: "Company",
      city: "City",
      street: "Street",
      postalCode: "12345",
    });

    expect(result).toBeNull();
  });

  it("treats empty strings as missing recruiter fields", () => {
    expect(() =>
      validateRecruiterFields({
        role: "recruiter",
        companyName: "",
        city: "City",
        street: "Street",
        postalCode: "12345",
      }),
    ).toThrow("Please fill out all fields");
  });
});
