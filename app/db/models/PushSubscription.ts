import mongoose, { model, Types, type InferSchemaType } from "mongoose";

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

// Infer TypeScript type for the schema
export type PushSubscriptionType = InferSchemaType<
  typeof pushSubscriptionSchema
> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<PushSubscriptionType>(
  "PushSubscription",
  pushSubscriptionSchema,
);
