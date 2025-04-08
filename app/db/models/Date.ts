import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const datesSchema = new mongoose.Schema(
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
type DateDoc = InferSchemaType<typeof datesSchema>;

// Create and export the types for this model
export type DateTypes = CreateModelTypes<DateDoc>;

// Export the specific types for different use cases
export type DateDB = DateTypes['DBType']; // For database operations
export type DateSerialized = DateTypes['SerializedType']; // For client-side data
export type DatePopulated = DateTypes['PopulatedType']; // If we had any populated fields

export default model<DateDB>("Date", datesSchema);
