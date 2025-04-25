import mongoose, { model, Types, type InferSchemaType } from "mongoose";

export const promptsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "A prompt must have a question"],
      trim: true,
    },
  },
  { timestamps: true },
);

// Infer TypeScript type for the schema
export type PromptType = InferSchemaType<typeof promptsSchema> & {
  question?: {
    _id: string; // Ensure this matches the actual type
    title: string; // Ensure this matches the actual type
  };
  answer?: string;
};
// Export the model
export default model<PromptType>("Prompt", promptsSchema);
