export interface EnvConfig {
  NODE_ENV?: string;
  DATABASE_URL?: string;
  SESSION_SECRET?: string;
  CLOUDINARY_URL?: string;
}
  
  export function isProduction(env: string | undefined): boolean {
    return env === "production";
  }
  
  export function isRequiredEnvPresent(value: string | undefined): boolean {
    return value !== undefined && value.trim().length > 0;
  }

  /**
   * Validates MongoDB-style connection URLs (mongodb:// or mongodb+srv://).
   * Returns false for undefined, empty, or malformed URLs.
   */
  export function isValidDatabaseUrl(value: string | undefined): boolean {
    if (value === undefined || value.trim().length === 0) return false;
    const trimmed = value.trim();
    try {
      const url = new URL(trimmed);
      const validProtocol =
        url.protocol === "mongodb:" || url.protocol === "mongodb+srv:";
      return validProtocol && url.hostname.length > 0;
    } catch {
      return false;
    }
  }

  /** Minimum length for a secure session secret (e.g. for signing cookies). */
  const MIN_SESSION_SECRET_LENGTH = 32;

  /**
   * Validates session secret: must be present, non-whitespace, and at least
   * MIN_SESSION_SECRET_LENGTH characters for basic security.
   */
  export function isValidSessionSecret(value: string | undefined): boolean {
    if (value === undefined) return false;
    const trimmed = value.trim();
    return trimmed.length >= MIN_SESSION_SECRET_LENGTH;
  }

  /**
   * Validates Cloudinary config URL (cloudinary://api_key:api_secret@cloud_name).
   * Returns true only when present and in the expected format.
   */
  export function isValidCloudinaryConfig(value: string | undefined): boolean {
    if (value === undefined || value.trim().length === 0) return false;
    const trimmed = value.trim();
    if (!trimmed.startsWith("cloudinary://")) return false;
    try {
      const url = new URL(trimmed);
      return url.protocol === "cloudinary:" && url.hostname.length > 0;
    } catch {
      return false;
    }
  }