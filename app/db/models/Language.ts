import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import { maxLength } from "zod";

const languageSchema = new mongoose.Schema(
  {
    _id: {
      type: String,
      required: true,
      maxLength: [
        3,
        "Language ID cannot be more than 3 characters ex. 'en', 'da', 'de'",
      ],
    },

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

// Infer TypeScript type for the schema
export type LanguageType = InferSchemaType<typeof languageSchema> & {
  title: string;
};
// Export the model
export default model<LanguageType>("Language", languageSchema);
