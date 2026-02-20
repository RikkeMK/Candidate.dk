import { describe, it, expect } from "vitest";
import {
  validateRequiredFields,
  validatePassword,
  validateRecruiterFields,
} from "./signupValidators";

describe("validateRequiredFields", () => {
  it("returns null when required fields are present", () => {
    const result = validateRequiredFields({
      email: "test@example.com",
      password: "Password123",
      confirmPassword: "Password123",
      firstName: "Test",
      lastName: "User",
    });

    expect(result).toBeNull();
  });

  it("returns error when a required field is missing", () => {
    const result = validateRequiredFields({
      email: "test@example.com",
      password: "Password123",
      confirmPassword: "Password123",
      firstName: "Test",
    });

    expect(result).toBe("Please fill out all fields");
  });

  it("treats empty strings as missing", () => {
    const result = validateRequiredFields({
      email: "",
      password: "Password123",
      confirmPassword: "Password123",
      firstName: "Test",
      lastName: "User",
    });

    expect(result).toBe("Please fill out all fields");
  });

  it("does not trim whitespace-only strings (edge case)", () => {
    const result = validateRequiredFields({
      email: "   ",
      password: "Password123",
      confirmPassword: "Password123",
      firstName: "Test",
      lastName: "User",
    });

    expect(result).toBeNull();
  });

  it("treats undefined or null as missing", () => {
    const resultUndefined = validateRequiredFields({
      email: undefined,
      password: "Password123",
      confirmPassword: "Password123",
      firstName: "Test",
      lastName: "User",
    });

    const resultNull = validateRequiredFields({
      email: null as unknown as string,
      password: "Password123",
      confirmPassword: "Password123",
      firstName: "Test",
      lastName: "User",
    });

    expect(resultUndefined).toBe("Please fill out all fields");
    expect(resultNull).toBe("Please fill out all fields");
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

  it("returns error when passwords do not match", () => {
    const result = validatePassword({
      password: "Password123",
      confirmPassword: "Password124",
    });

    expect(result).toBe("Passwords do not match");
  });

  it("treats undefined vs empty string as mismatch", () => {
    const result = validatePassword({
      password: undefined,
      confirmPassword: "",
    });

    expect(result).toBe("Passwords do not match");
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
    const result = validateRecruiterFields({
      role: "recruiter",
      companyName: "Company",
      city: "City",
      street: "Street",
    });

    expect(result).toBe("Please fill out all fields");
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
    const result = validateRecruiterFields({
      role: "recruiter",
      companyName: "",
      city: "City",
      street: "Street",
      postalCode: "12345",
    });

    expect(result).toBe("Please fill out all fields");
  });
});
