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
    expireAt: { type: Date, expires: 120 }, // change to 3600 in prod
  },
  { timestamps: true },
);

// InferSchemaType
export type EducationType = InferSchemaType<typeof resetTokenSchema> & {
  _id: Types.ObjectId;
};
// Export the model
export default model<EducationType>("Education", resetTokenSchema);
