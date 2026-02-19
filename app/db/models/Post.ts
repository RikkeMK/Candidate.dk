import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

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
export type PostType = ModelType<typeof postSchema>;
export default model<PostType>("Post", postSchema);
