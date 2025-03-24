import mongoose from "mongoose";

export const pushSubscriptionSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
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

export default mongoose.model("PushSubscription", pushSubscriptionSchema);
