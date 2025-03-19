import mongoose from "mongoose";

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
  },
  {
    timestamps: true,
  },
);

export default mongoose.model("Skill", skillSchema);
