/**
 * Attempts a quick conversion for simple ObjectId cases.
 * Handles strings, null/undefined, and native BSON ObjectId types.
 *
 * @param objectId - The ObjectId to convert
 * @returns The string representation, or undefined if the format requires further processing
 */
export function tryDirectConversion(objectId: any): string | undefined {
  // If it's a string already, return it
  if (typeof objectId === "string") {
    return objectId;
  }

  // If it's null or undefined, return empty string
  if (objectId == null) {
    return "";
  }

  // Native BSON ObjectId with toString() method
  if (
    typeof objectId.toString === "function" &&
    objectId._bsontype === "ObjectId"
  ) {
    return objectId.toString();
  }

  return undefined;
}

/**
 * Converts a network-serialized ObjectId buffer to a hex string.
 * Handles objects with a buffer property containing byte values.
 *
 * @param buffer - An object with numeric keys mapping to byte values
 * @returns The hex string representation of the buffer
 *
 * @example
 * const buffer = { "0": 100, "1": 246, "2": 57, "3": 181, "4": 215, "5": 58, "6": 154, "7": 203, "8": 21, "9": 69, "10": 66, "11": 254 };
 * bufferToHexString(buffer); // "64f639b5d73a9acb154542fe"
 */
export function bufferToHexString(buffer: Record<string, number>): string {
  return Object.values(buffer)
    .map((byte) => (byte as number).toString(16).padStart(2, "0"))
    .join("");
}

/**
 * Converts an array-like object (e.g., Uint8Array) to a hex string.
 *
 * @param arrayLike - An array-like object containing byte values
 * @returns The hex string representation
 *
 * @example
 * const uint8Array = new Uint8Array([100, 246, 57, 181, 215, 58, 154, 203, 21, 69, 66, 254]);
 * arrayLikeToHexString(uint8Array); // "64f639b5d73a9acb154542fe"
 */
export function arrayLikeToHexString(arrayLike: ArrayLike<number>): string {
  return Array.from(arrayLike)
    .map((byte) => (byte as number).toString(16).padStart(2, "0"))
    .join("");
}



/**
 * Helper function to convert a network-serialized ObjectId to a hex string.
 * Because MongoDB ObjectId is a binary structure, it is serialized in different
 * ways depending on the context (MongoDB driver, Mongoose, network
 * serialization, etc.)
 *
 * This function handles different possible formats:
 * - Original MongoDB ObjectId with .toString() method
 * - Network serialized object with buffer property
 * - ObjectId with id property (common in some serialization scenarios)
 *
 * @example
 * const mongooseObjectFromLoaderData = {
 *   _id: {
 *     buffer: {
 *       "0": 100, "1": 246, "2": 57, "3": 181, "4": 215, "5": 58, "6": 154,
 *       "7": 203, "8": 21, "9": 69, "10": 66, "11": 254
 *     }
 *   }
 * };
 * const hexString = objectIdToString(mongooseObjectFromLoaderData._id);
 * console.log(hexString); // "64f639b5d73a9acb154542fe"
 *
 * @param objectId The ObjectId in various possible formats
 * @returns Hex string representation of the ObjectId
 */
export function objectIdToString(objectId: any): string {
  // Try direct conversion for simple cases
  const direct = tryDirectConversion(objectId);
  if (direct !== undefined) {
    return direct;
  }

  // Case 2: Network serialized with buffer property
  if (objectId.buffer && typeof objectId.buffer === "object") {
    return bufferToHexString(objectId.buffer);
  }

  // Case 3: ObjectId with id property (e.g., { id: Uint8Array })
  if (objectId.id && typeof objectId.id === "object") {
    try {
      return arrayLikeToHexString(objectId.id);
    } catch (e) {
      console.error("Failed to convert ObjectId.id to string", e);
    }
  }

  // Case 4: If it has _id property, try with that
  if (objectId._id) {
    return objectIdToString(objectId._id);
  }

  // Fallback: throw a descriptive error
  throw new Error(`Unknown ObjectId format: ${JSON.stringify(objectId)}`);
}
