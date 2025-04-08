import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

const languageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxLength: [50, "Language name cannot be more than 50 characters"],
    },
  },
  {
    timestamps: true,
  },
);

// Define the base type without _id
type LanguageDoc = InferSchemaType<typeof languageSchema>;

// Create and export the types for this model
export type LanguageTypes = CreateModelTypes<LanguageDoc>;

// Export the specific types for different use cases
export type LanguageDB = LanguageTypes['DBType']; // For database operations
export type LanguageSerialized = LanguageTypes['SerializedType']; // For client-side data
export type LanguagePopulated = LanguageTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<LanguageDB>("Language", languageSchema);
