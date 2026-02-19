import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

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

export type AdminType = ModelType<typeof adminSchema>;

export default model<AdminType>("Admin", adminSchema);
