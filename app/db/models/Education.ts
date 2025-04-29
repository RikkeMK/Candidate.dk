import mongoose, { model, type InferSchemaType } from "mongoose";

export const educationsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
  },
  { timestamps: true },
);

// InferSchemaType
export type EducationType = InferSchemaType<typeof educationsSchema> & {
  _id: mongoose.Types.ObjectId;
};

// Export the model
export default model<EducationType>("Education", educationsSchema);
