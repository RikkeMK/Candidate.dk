import mongoose from "mongoose";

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

export default mongoose.model("PersonalCompetence", personalCompetencesSchema);
