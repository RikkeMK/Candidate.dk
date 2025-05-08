import mongoose, { model, Types, type InferSchemaType } from "mongoose";

const languageSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      maxLength: [50, "Language name cannot be more than 50 characters"],
    },
  },
  {
    timestamps: true,
  },
);

// Infer TypeScript type for the schema
export type LanguageType = InferSchemaType<typeof languageSchema> & {
  _id: Types.ObjectId;
  title: string;
};
// Export the model
export default model<LanguageType>("Language", languageSchema);
