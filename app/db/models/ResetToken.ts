import mongoose, { Types, model, type InferSchemaType } from "mongoose";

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
    expireAt: {
      type: Date,
      required: true,
      expires: 120,
    },
  },
  { timestamps: true },
);

// Ensure the TTL index is created
resetTokenSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

// InferSchemaType
export type ResetToken = InferSchemaType<typeof resetTokenSchema> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<ResetToken>("ResetToken", resetTokenSchema);
