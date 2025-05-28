import mongoose, { Types, model, type InferSchemaType } from "mongoose";

const profileHideReasonLogSchema = new mongoose.Schema(
  {
    candidateId: {
      type: Types.ObjectId,
      ref: "User",
      required: true,
    },
    reason: {
      type: String,
      enum: [
        "to update my information",
        "found internship/job through candidate",
        "found internship/job elsewhere",
        "other",
      ],
      required: true,
    },
  },
  { timestamps: true },
);

export type ProfileHideReasonLogType = InferSchemaType<
  typeof profileHideReasonLogSchema
> & {
  _id: Types.ObjectId;
};

export default model<ProfileHideReasonLogType>(
  "ProfileHideReasonLog",
  profileHideReasonLogSchema,
);
