import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

export const programsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      unique: [true, "A program with this title already exists"],
    },
  },
  { timestamps: true },
);

export type ProgramType = ModelType<typeof programsSchema>;
// Export the model
export default model<ProgramType>("Program", programsSchema);
