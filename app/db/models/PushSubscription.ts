import mongoose, { model, Types } from "mongoose";
import type { ModelType } from "~/db/types";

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

export type PushSubscriptionType = ModelType<typeof pushSubscriptionSchema>;
// Export the model
export default model<PushSubscriptionType>(
  "PushSubscription",
  pushSubscriptionSchema,
);
