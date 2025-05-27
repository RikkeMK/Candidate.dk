import mongoose, { model, Types, type InferSchemaType } from "mongoose";

export const personalCompetencesSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
      unique: [true, "A personal competence with this title already exists"],
    },
  },
  { timestamps: true },
);

// Infer TypeScript type for the schema
export type PersonalCompetenceType = InferSchemaType<
  typeof personalCompetencesSchema
> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<PersonalCompetenceType>(
  "PersonalCompetences",
  personalCompetencesSchema,
);
