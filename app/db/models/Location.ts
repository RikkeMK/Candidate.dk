import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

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
export type LocationType = ModelType<typeof locationsSchema>;
// Export the model
export default model<LocationType>("Location", locationsSchema);
