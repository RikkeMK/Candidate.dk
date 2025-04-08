import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { CreateModelTypes, Ref } from "~/lib/mongooseTypes";
import type { UserDB } from "./User";

export const pushSubscriptionSchema = new mongoose.Schema({
  userId: {
    type: Types.ObjectId,
    required: true,
    ref: "User",
    unique: true,
  },
  subscription: [
    {
      keys: {
        p256dh: { type: String, required: true },
        auth: { type: String, required: true },
      },
      endpoint: { type: String, required: true },
    },
  ],
});

pushSubscriptionSchema.index({ userId: 1 });

// Define the base type without populated references
type PushSubscriptionBase = Omit<InferSchemaType<typeof pushSubscriptionSchema>, 'userId'> & {
  userId: Types.ObjectId;
};

// Define the populated version with references resolved
interface PushSubscriptionPopulated extends Omit<PushSubscriptionBase, 'userId'> {
  userId: Ref<UserDB>;
}

// Create and export the types for this model
export type PushSubscriptionTypes = CreateModelTypes<PushSubscriptionBase, PushSubscriptionPopulated>;

// Export the specific types for different use cases
export type PushSubscriptionDB = PushSubscriptionTypes['DBType']; // For database operations
export type PushSubscriptionSerialized = PushSubscriptionTypes['SerializedType']; // For client-side data
export type PushSubscriptionPopulatedDB = PushSubscriptionTypes['PopulatedType']; // For populated queries

// Export the model
export default model<PushSubscriptionDB>(
  "PushSubscription",
  pushSubscriptionSchema,
);
