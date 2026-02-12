import { describe, it, expect } from "vitest";
import {
  createValidationError,
  //   createFailedValidationError,
  hasValidationError,
  getValidationError,
  countingValidationErrors,
  groupValidationErrorsByField,
} from "./validationErrorHelpers";

describe("Validation Error Helpers", () => {
  it("should create a validation error", () => {
    const error = createValidationError("username", "Username is required");
    expect(error).toEqual({
      field: "username",
      message: "Username is required",
    });
  });

  it("should check if a validation error exists", () => {
    const errors = [
      createValidationError("username", "Username is required"),
      createValidationError("password", "Password is required"),
    ];
    expect(hasValidationError(errors, "username", "Username is required")).toBe(
      true,
    );
    expect(hasValidationError(errors, "email", "Email is required")).toBe(
      false,
    );
  });

  it("should get validation errors for a specific field", () => {
    const errors = [
      createValidationError("username", "Username is required"),
      createValidationError(
        "username",
        "Username must be at least 3 characters",
      ),
      createValidationError("password", "Password is required"),
    ];
    expect(
      getValidationError(errors, "username", "Username is required"),
    ).toEqual(["Username is required"]);
    expect(
      getValidationError(
        errors,
        "username",
        "Username must be at least 3 characters",
      ),
    ).toEqual(["Username must be at least 3 characters"]);
    expect(getValidationError(errors, "email", "Email is required")).toEqual(
      [],
    );
  });

  it("should count validation errors for a specific field", () => {
    const errors = [
      createValidationError("username", "Username is required"),
      createValidationError(
        "username",
        "Username must be at least 3 characters",
      ),
      createValidationError("password", "Password is required"),
    ];
    expect(countingValidationErrors(errors, "username")).toBe(2);
    expect(countingValidationErrors(errors, "password")).toBe(1);
    expect(countingValidationErrors(errors, "email")).toBe(0);
  });

  it("should group validation errors by field", () => {
    const errors = [
      createValidationError("username", "Username is required"),
      createValidationError(
        "username",
        "Username must be at least 3 characters",
      ),
      createValidationError("password", "Password is required"),
    ];
    expect(groupValidationErrorsByField(errors)).toEqual({
      username: [
        "Username is required",
        "Username must be at least 3 characters",
      ],
      password: ["Password is required"],
    });
  });
});
