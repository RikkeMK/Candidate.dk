import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const tagsSchema = new mongoose.Schema(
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
type TagDoc = InferSchemaType<typeof tagsSchema>;

// Create and export the types for this model
export type TagTypes = CreateModelTypes<TagDoc>;

// Export the specific types for different use cases
export type TagDB = TagTypes['DBType']; // For database operations
export type TagSerialized = TagTypes['SerializedType']; // For client-side data
export type TagPopulated = TagTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<TagDB>("Tag", tagsSchema);
