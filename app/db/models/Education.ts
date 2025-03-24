import mongoose from "mongoose";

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
export default mongoose.model("Education", educationsSchema);
