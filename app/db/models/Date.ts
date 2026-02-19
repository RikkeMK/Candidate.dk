import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

export const datesSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
  },
  { timestamps: true },
);

export type DateType = ModelType<typeof datesSchema>;

export default model<DateType>("Date", datesSchema);
