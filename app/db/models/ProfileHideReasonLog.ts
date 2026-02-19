import mongoose, { Types, model } from "mongoose";
import type { ModelType } from "~/db/types";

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

export type ProfileHideReasonLogType = ModelType<typeof profileHideReasonLogSchema>;

export default model<ProfileHideReasonLogType>(
  "ProfileHideReasonLog",
  profileHideReasonLogSchema,
);
