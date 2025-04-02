import mongoose, { model, type InferSchemaType } from "mongoose";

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

// Infer TypeScript type for the schema
export type DateType = InferSchemaType<typeof datesSchema>;

export default model<DateType>("Date", datesSchema);
