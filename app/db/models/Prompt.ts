import mongoose, { model, Types, type InferSchemaType } from "mongoose";

export const promptsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "A prompt must have a question"],
      trim: true,
      maxlength: [100, "A prompt cannot be longer than 100 characters"],
      unique: [true, "A prompt with this title already exists"],
    },
  },
  { timestamps: true },
);

// Infer TypeScript type for the schema
export type PromptType = InferSchemaType<typeof promptsSchema> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<PromptType>("Prompt", promptsSchema);
