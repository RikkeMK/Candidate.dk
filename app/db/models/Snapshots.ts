import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";

const snapshotSchema = new mongoose.Schema(
  {
    time: {
      type: Date,
      required: [true, "Snapshot time is required"],
    },
    candidates: {
      count: { type: Number, required: true },
      activeCount: { type: Number, required: true },
      visibleCount: { type: Number, required: true },
      wantInternship: { type: Number, required: true },
      wantPartTime: { type: Number, required: true },
      wantFullTime: { type: Number, required: true },
    },
    recruiters: {
      count: { type: Number, required: true },
      activeCount: { type: Number, required: true },
    },
    educations: [{ type: Object }],
  },
  {
    timestamps: true,
  },
);

export type SnapshotType = ModelType<typeof snapshotSchema>;

export default model<SnapshotType>("Snapshot", snapshotSchema);
