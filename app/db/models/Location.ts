import mongoose, { model, Types, type InferSchemaType } from "mongoose";

export const locationsSchema = new mongoose.Schema(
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
export type LocationType = InferSchemaType<typeof locationsSchema> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<LocationType>("Location", locationsSchema);
