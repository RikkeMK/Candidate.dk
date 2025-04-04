import mongoose, { model, type InferSchemaType } from "mongoose";

const languageSchema = new mongoose.Schema(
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

// Infer TypeScript type for the schema
export type LanguageType = InferSchemaType<typeof languageSchema>;
// Export the model
export default model<LanguageType>("Language", languageSchema);
