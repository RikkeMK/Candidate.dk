import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

const languageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxLength: [50, "Language name cannot be more than 50 characters"],
      unique: [true, "A language with this name already exists"],
    },
  },
  {
    timestamps: true,
  },
);

export type LanguageType = ModelType<typeof languageSchema>;
// Export the model
export default model<LanguageType>("Language", languageSchema);
