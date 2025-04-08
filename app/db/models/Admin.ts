import mongoose, { model, Types, type InferSchemaType } from "mongoose";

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

// Infer TypeScript type for the schema
export type AdminType = InferSchemaType<typeof adminSchema> & {
  _id: Types.ObjectId;
};

export default model<AdminType>("Admin", adminSchema);
