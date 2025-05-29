import mongoose, { Types, model, type InferSchemaType } from "mongoose";

export const educationsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      unique: [true, "An education with this title already exists"],
    },
  },
  { timestamps: true },
);

// InferSchemaType
export type EducationType = InferSchemaType<typeof educationsSchema> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<EducationType>("Education", educationsSchema);
