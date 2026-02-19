import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

export const tagsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

export type TagType = ModelType<typeof tagsSchema>;
// Export the model
export default model<TagType>("Tag", tagsSchema);
