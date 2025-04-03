import mongoose, { type InferSchemaType, model } from "mongoose";

export const languagesSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true,
  },
  _id: {
    type: String,
    required: true,
  },
});
// Infer TypeScript type for the schema
export type LanguageType = InferSchemaType<typeof languagesSchema>;
// Export the model
export default model<LanguageType>("Language", languagesSchema);
