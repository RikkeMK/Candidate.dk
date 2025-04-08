import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes } from "~/lib/mongooseTypes";

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

// Define the base type without _id
type SkillDoc = InferSchemaType<typeof skillSchema>;

// Create and export the types for this model
export type SkillTypes = CreateModelTypes<SkillDoc>;

// Export the specific types for different use cases
export type SkillDB = SkillTypes['DBType']; // For database operations
export type SkillSerialized = SkillTypes['SerializedType']; // For client-side data
export type SkillPopulated = SkillTypes['PopulatedType']; // If we had any populated fields

// Export the model
export default model<SkillDB>("Skill", skillSchema);
