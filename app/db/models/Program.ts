import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const programsSchema = new mongoose.Schema(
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
type ProgramDoc = InferSchemaType<typeof programsSchema>;

// Create and export the types for this model
export type ProgramTypes = CreateModelTypes<ProgramDoc>;

// Export the specific types for different use cases
export type ProgramDB = ProgramTypes['DBType']; // For database operations
export type ProgramSerialized = ProgramTypes['SerializedType']; // For client-side data
export type ProgramPopulated = ProgramTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<ProgramDB>("Program", programsSchema);
