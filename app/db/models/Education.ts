import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const educationsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
  },
  { timestamps: true },
);

// Define the base type without _id
type EducationDoc = InferSchemaType<typeof educationsSchema>;

// Create and export the types for this model
export type EducationTypes = CreateModelTypes<EducationDoc>;

// Export the specific types for different use cases
export type EducationDB = EducationTypes['DBType']; // For database operations
export type EducationSerialized = EducationTypes['SerializedType']; // For client-side data
export type EducationPopulated = EducationTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<EducationDB>("Education", educationsSchema);
