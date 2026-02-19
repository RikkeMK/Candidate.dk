import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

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

export type PromptType = ModelType<typeof promptsSchema>;
// Export the model
export default model<PromptType>("Prompt", promptsSchema);
