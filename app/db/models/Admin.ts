import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes, Ref } from "~/lib/mongooseTypes";
import type { UserDB } from "./User";

const adminSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    permissions: [
      {
        type: String,
      },
    ],
    lastPlatformUpdate: {
      type: Date,
    },
    notes: {
      type: String,
    },
  },
  { timestamps: true },
);

// Create index on userId for faster lookup
adminSchema.index({ userId: 1 });

// Define the base type without populated references
type AdminBase = Omit<InferSchemaType<typeof adminSchema>, 'userId'> & {
  userId: Types.ObjectId;
};

// Define the populated version with references resolved
interface AdminPopulated extends Omit<AdminBase, 'userId'> {
  userId: Ref<UserDB>;
}

// Create and export the types for this model
export type AdminTypes = CreateModelTypes<AdminBase, AdminPopulated>;

// Export the specific types for different use cases
export type AdminDB = AdminTypes['DBType']; // For database operations
export type AdminSerialized = AdminTypes['SerializedType']; // For client-side data
export type AdminPopulatedDB = AdminTypes['PopulatedType']; // For populated queries

// Export the model
export default model<AdminDB>("Admin", adminSchema);
