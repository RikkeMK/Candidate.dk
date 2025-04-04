import mongoose, { model, type InferSchemaType } from "mongoose";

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

// Infer TypeScript type for the schema
export type PersonalCompetenceType = InferSchemaType<
  typeof personalCompetencesSchema
>;
// Export the model
export default model<PersonalCompetenceType>(
  "PersonalCompetences",
  personalCompetencesSchema,
);
