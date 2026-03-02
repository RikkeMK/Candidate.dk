import mongoose, { Types, model, type InferSchemaType } from "mongoose";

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

snapshotSchema.index({ time: 1 });

// Infer TypeScript type for the schema
export type SnapshotType = InferSchemaType<typeof snapshotSchema> & {
  _id: Types.ObjectId;
};

export default model<SnapshotType>("Snapshot", snapshotSchema);
