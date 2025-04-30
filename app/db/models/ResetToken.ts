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
      default: () => new Date(Date.now() + 1000 * 60 * 2), // ⏱️ 2 min for test
      expires: 0, // tells MongoDB to delete document exactly at expireAt
    },
  },
  { timestamps: true },
);

resetTokenSchema.index({ expireAt: 1 }, { expireAfterSeconds: 0 });

// Infer the TS type
export type ResetToken = InferSchemaType<typeof resetTokenSchema> & {
  _id: Types.ObjectId;
};

// Export the model
export default model<ResetToken>("ResetToken", resetTokenSchema);
