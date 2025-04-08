import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const promptsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "A prompt must have a question"],
      trim: true,
    },
  },
  { timestamps: true },
);

// Define the base type without _id
type PromptDoc = InferSchemaType<typeof promptsSchema>;

// Create and export the types for this model
export type PromptTypes = CreateModelTypes<PromptDoc>;

// Export the specific types for different use cases
export type PromptDB = PromptTypes['DBType']; // For database operations
export type PromptSerialized = PromptTypes['SerializedType']; // For client-side data
export type PromptPopulated = PromptTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<PromptDB>("Prompt", promptsSchema);
