import mongoose, { model, Types, type InferSchemaType } from "mongoose";
import type { UserType } from "~/db/models/User";
import type { EducationType } from "~/db/models/Education";

export const contactLogSchema = new mongoose.Schema(
  {
    candidateId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
    },
    recruiterId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        },
        profileSnapshot: {
          type: mongoose.Schema.Types.ObjectId,
        },
  },
  { timestamps: true },
);

// Infer TypeScript type for the schema
export type ContactLogType = InferSchemaType<typeof contactLogSchema> & {
  _id: Types.ObjectId;
};

export default model<ContactLogType>("ContactLog", contactLogSchema);
