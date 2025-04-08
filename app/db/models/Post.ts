import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes, Ref } from "~/lib/mongooseTypes";
import type { AdminDB } from "./Admin";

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

// Define the base type without populated references
type PostBase = Omit<InferSchemaType<typeof postSchema>, 'admin'> & {
  admin: Types.ObjectId;
};

// Define the populated version with references resolved
interface PostPopulated extends Omit<PostBase, 'admin'> {
  admin: Ref<AdminDB>;
}

// Create and export the types for this model
export type PostTypes = CreateModelTypes<PostBase, PostPopulated>;

// Export the specific types for different use cases
export type PostDB = PostTypes['DBType']; // For database operations
export type PostSerialized = PostTypes['SerializedType']; // For client-side data
export type PostPopulatedDB = PostTypes['PopulatedType']; // For populated queries

// Export the model
export default model<PostDB>("Post", postSchema);
