import mongoose, { Types, model, type InferSchemaType } from "mongoose";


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

// Infer TypeScript type for the schema
export type SkillType = InferSchemaType<typeof skillSchema> & {
  _id: Types.ObjectId;
};

// Export the model
export default model<SkillType>("Skill", skillSchema);
