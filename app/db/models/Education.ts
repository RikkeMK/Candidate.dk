import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

export const educationsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      unique: [true, "An education with this title already exists"],
    },
  },
  { timestamps: true },
);

export type EducationType = ModelType<typeof educationsSchema>;
// Export the model
export default model<EducationType>("Education", educationsSchema);
