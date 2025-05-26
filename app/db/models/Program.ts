import mongoose, { Types, model, type InferSchemaType } from "mongoose";

export const programsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      unique: [true, "A program with this title already exists"],
    },
  },
  { timestamps: true },
);

// Infer TypeScript type for the schema
export type ProgramType = InferSchemaType<typeof programsSchema> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<ProgramType>("Program", programsSchema);
