import mongoose, { Types, model, type InferSchemaType } from "mongoose";

const snapshotSchema = new mongoose.Schema(
  {
    time: {
      type: Date,
      required: [true, "Snapshot time is required"],
    },
    candidates: {
      count: Number,
      activeCount: Number,
      visibleCount: Number,
      wantInternship: Number,
      wantPartTime: Number,
      wantFullTime: Number,
    },
    recruiters: {
      count: Number,
      activeCount: Number,
    },
    educations: [
      {
        title: String,
        count: Number,
      },
    ],
  },
  {
    timestamps: true,
  },
);

// Infer TypeScript type for the schema
export type SnapshotType = InferSchemaType<typeof snapshotSchema> & {
  _id: Types.ObjectId;
};

export default model<SnapshotType>("Snapshot", snapshotSchema);
