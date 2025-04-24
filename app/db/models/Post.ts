import mongoose, { model, Types, type InferSchemaType } from "mongoose";

export const postSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    content: {
      type: String,
      required: true,
    },
    image: {
      type: String,
    },
    users: {
      type: String,
      enum: ["candidates", "recruiters", "all", "public"],
      required: true,
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    admin: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true },
);
// Infer TypeScript type for the schema
export type PostType = InferSchemaType<typeof postSchema> & {
  _id: Types.ObjectId;
};
export default model<PostType>("Post", postSchema);
