import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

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

export type PersonalCompetenceType = ModelType<typeof personalCompetencesSchema>;
// Export the model
export default model<PersonalCompetenceType>(
  "PersonalCompetences",
  personalCompetencesSchema,
);
