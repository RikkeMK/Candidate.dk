import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const locationsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

// Define the base type without _id
type LocationDoc = InferSchemaType<typeof locationsSchema>;

// Create and export the types for this model
export type LocationTypes = CreateModelTypes<LocationDoc>;

// Export the specific types for different use cases
export type LocationDB = LocationTypes['DBType']; // For database operations
export type LocationSerialized = LocationTypes['SerializedType']; // For client-side data
export type LocationPopulated = LocationTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<LocationDB>("Location", locationsSchema);
