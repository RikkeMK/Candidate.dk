import mongoose from "mongoose";

export const programsSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
  },
  { timestamps: true },
);

export default mongoose.model("Program", programsSchema);
