import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

export const resetTokenSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    token: {
      type: String,
      required: true,
    },
    expireAt: { type: Date, expires: 900 }, // Set to 15 minutes to match forgot-password action
  },
  { timestamps: true },
);

// Infer the TS type
export type ResetTokenType = ModelType<typeof resetTokenSchema>;

// Export the model
export default model<ResetTokenType>("ResetToken", resetTokenSchema);
