import mongoose, { model, type InferSchemaType } from "mongoose";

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

// Infer TypeScript type for the schema
export type TagType = InferSchemaType<typeof tagsSchema>;
// Export the model
export default model<TagType>("Tag", tagsSchema);
