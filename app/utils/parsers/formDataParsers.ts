/**
 * FormData Parser Utilities
 *
 * Type-safe utility functions for extracting and converting values from FormData objects.
 */

/**
 * Extracts a trimmed string value from FormData.
 *
 * @param formData - The FormData object to extract from
 * @param key - The key to look up
 * @param defaultValue - Value to return if key is missing or empty (default: "")
 * @returns The trimmed string value or default
 *
 * @example
 * const name = getStringFromFormData(formData, "name", "Anonymous");
 */
export function getStringFromFormData(
  formData: FormData,
  key: string,
  defaultValue: string = ""
): string {
  const value = formData.get(key);
  return value ? String(value).trim() : defaultValue;
}

/**
 * Parses a boolean value from FormData.
 * Recognizes "true", "1", and "on" (checkbox default) as truthy values.
 * Case-insensitive and trims whitespace.
 *
 * @param formData - The FormData object to extract from
 * @param key - The key to look up
 * @param defaultValue - Value to return if key is missing (default: false)
 * @returns The parsed boolean value or default
 *
 * @example
 * const isActive = getBooleanFromFormData(formData, "active", false);
 */
export function getBooleanFromFormData(
  formData: FormData,
  key: string,
  defaultValue: boolean = false
): boolean {
  const value = formData.get(key);
  if (value === null || value === undefined) return defaultValue;
  const strValue = String(value).toLowerCase().trim();
  return strValue === "true" || strValue === "1" || strValue === "on";
}

/**
 * Parses a numeric value from FormData.
 * Supports integers, floats, negative numbers, and scientific notation.
 * Returns default for NaN results (e.g., non-numeric strings like "abc").
 *
 * @param formData - The FormData object to extract from
 * @param key - The key to look up
 * @param defaultValue - Value to return if key is missing or invalid (default: 0)
 * @returns The parsed number or default
 *
 * @example
 * const age = getNumberFromFormData(formData, "age", 18);
 */
export function getNumberFromFormData(
  formData: FormData,
  key: string,
  defaultValue: number = 0
): number {
  const value = formData.get(key);
  if (value === null || value === undefined) return defaultValue;
  const parsed = Number(value);
  // Return default if parsing resulted in NaN (e.g., "abc" -> NaN)
  return isNaN(parsed) ? defaultValue : parsed;
}

/**
 * Extracts all values for a key as a string array.
 * Uses FormData.getAll() to retrieve multiple values with the same key.
 * Trims whitespace and filters out empty values.
 *
 * @param formData - The FormData object to extract from
 * @param key - The key to look up (can have multiple values via append())
 * @returns Array of non-empty trimmed strings, or empty array if key is missing
 *
 * @example
 * // For form with: tags=javascript, tags=typescript, tags=react
 * const tags = getStringArrayFromFormData(formData, "tags");
 * // Returns: ["javascript", "typescript", "react"]
 */
export function getStringArrayFromFormData(
  formData: FormData,
  key: string
): string[] {
  const values = formData.getAll(key);
  // Convert to strings, trim whitespace, and filter out empty values
  return values.map((v) => String(v).trim()).filter(Boolean);
}
