import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

export const personalCompetencesSchema = new mongoose.Schema(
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
type PersonalCompetenceDoc = InferSchemaType<typeof personalCompetencesSchema>;

// Create and export the types for this model
export type PersonalCompetenceTypes = CreateModelTypes<PersonalCompetenceDoc>;

// Export the specific types for different use cases
export type PersonalCompetenceDB = PersonalCompetenceTypes['DBType']; // For database operations
export type PersonalCompetenceSerialized = PersonalCompetenceTypes['SerializedType']; // For client-side data
export type PersonalCompetencePopulated = PersonalCompetenceTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<PersonalCompetenceDB>(
  "PersonalCompetences",
  personalCompetencesSchema,
);
