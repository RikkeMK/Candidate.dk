import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

const skillSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
      unique: [true, "A skill with this name already exists"],
    },
  },
  {
    timestamps: true,
  },
);

export type SkillType = ModelType<typeof skillSchema>;

// Export the model
export default model<SkillType>("Skill", skillSchema);
