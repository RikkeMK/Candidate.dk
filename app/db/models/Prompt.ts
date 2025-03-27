import mongoose from "mongoose";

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
export default mongoose.model("Prompt", promptsSchema);
