import { Types } from "mongoose";

/**
 * Recursively converts all ObjectId instances to hex strings.
 * Call in loaders before returning data to ensure clean serialization
 * across the React Router / turbo-stream boundary.
 *
 * Preserves Date objects (turbo-stream handles them natively).
 */
export function serialize<T>(data: T): T {
  return _convert(data) as T;
}

function _convert(val: unknown): unknown {
  if (val == null) return val;
  if (val instanceof Types.ObjectId) return val.toHexString();
  if (val instanceof Date) return val;
  if (Array.isArray(val)) return val.map(_convert);
  if (typeof val === "object") {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(val)) {
      out[k] = _convert(v);
    }
    return out;
  }
  return val;
}
