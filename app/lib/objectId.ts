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
  // If it's a string already, return it
  if (typeof objectId === "string") {
    return objectId;
  }

  // If it's null or undefined, return empty string
  if (objectId == null) {
    return "";
  }

  // Case 1: If toString() method exists and it's a function (original ObjectId)
  if (
    typeof objectId.toString === "function" &&
    objectId._bsontype === "ObjectId"
  ) {
    return objectId.toString();
  }

  // Case 2: Network serialized with buffer property
  if (objectId.buffer && typeof objectId.buffer === "object") {
    return Object.values(objectId.buffer)
      .map((byte) => (byte as number).toString(16).padStart(2, "0"))
      .join("");
  }

  // Case 3: ObjectId with id property (e.g., { id: Uint8Array })
  if (objectId.id && typeof objectId.id === "object") {
    // Handle Uint8Array or similar array-like object
    try {
      return Array.from(objectId.id)
        .map((byte) => (byte as number).toString(16).padStart(2, "0"))
        .join("");
    } catch (e) {
      console.error("Failed to convert ObjectId.id to string", e);
    }
  }

  // Case 4: If it has _id property, try with that
  if (objectId._id) {
    return objectIdToString(objectId._id);
  }

  // Fallback: return a placeholder or log an error
  console.error("Unknown ObjectId format:", objectId);
  return "unknown-id";
}
