export function parsePort(
  portString: string | undefined,
  defaultPort: number = 5173,
): number {
  if (portString === undefined || portString.trim() === "") return defaultPort;
  const trimmed = portString.trim();
  if (!/^\d+$/.test(trimmed)) return defaultPort;
  const parsed = parseInt(trimmed, 10);
  return parsed <= 0 || parsed > 65535 ? defaultPort : parsed;
}

export function parseBoolean(
  value: string | undefined,
  defaultValue: boolean = false,
): boolean {
  if (value === undefined) return defaultValue;
  const lower = value.trim().toLowerCase();
  if (lower === "true" || lower === "1" || lower === "yes") return true;
  if (lower === "false" || lower === "0" || lower === "no") return false;
  return defaultValue;
}

/**
 * Parses a comma-separated string into an array of trimmed non-empty strings.
 */
export function parseCommaSeparatedList(value: string | undefined): string[] {
  if (value === undefined || value.trim() === "") return [];
  return value
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
}

/**
 * Returns a valid MongoDB URL string or null if missing/invalid.
 */
export function parseDatabaseUrl(value: string | undefined): string | null {
  if (value === undefined || value.trim() === "") return null;
  const trimmed = value.trim();
  try {
    const url = new URL(trimmed);
    const valid =
      (url.protocol === "mongodb:" || url.protocol === "mongodb+srv:") &&
      url.hostname.length > 0;
    return valid ? trimmed : null;
  } catch {
    return null;
  }
}

/**
 * Parses a database name (e.g. from MONGODB_DB env). Returns trimmed non-empty string or null.
 */
export function parseDatabaseName(value: string | undefined): string | null {
  if (value === undefined) return null;
  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}