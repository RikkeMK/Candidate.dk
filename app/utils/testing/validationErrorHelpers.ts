// Basic type interface for field and message both string
export default interface ValidationErrors {
  field: string;
  message: string;
}

// Helper functions for validation errors
export function createValidationError(
  field: string,
  message: string,
): ValidationErrors {
  return { field, message };
}

// Check if a validation error exists for a specific field and message
export function hasValidationError(
  error: ValidationErrors[],
  field: string,
  message: string,
): boolean {
  return error.some((err) => err.field === field && err.message === message);
}

// Get validation errors for a specific field and message
export function getValidationError(
  error: ValidationErrors[],
  field: string,
  message: string,
): string[] {
  if (!field) return error.map((e) => e.message);
  return error
    .filter((err) => err.field === field && err.message === message)
    .map((e) => e.message);
}

// Count validation errors for a specific field. Used in tests: "should count validation errors for a specific field"
export function countingValidationErrors(
  error: ValidationErrors[],
  field?: string,
): number {
  if (!field) return error.length;
  return error.filter((err) => err.field === field).length;
}

// Group validation errors by field. Used in tests: "should group validation errors by field"
export function groupValidationErrorsByField(
  error: ValidationErrors[],
): Record<string, string[]> {
  return error.reduce(
    (acc, err) => {
      if (!acc[err.field]) {
        acc[err.field] = [];
      }
      acc[err.field].push(err.message);
      return acc;
    },
    {} as Record<string, string[]>,
  );
}
