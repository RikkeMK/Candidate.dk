import mongoose, { model } from "mongoose";
import type { ModelType } from "~/db/types";
/**
 * SearchLog model to track search queries made by recruiters.
 * This model stores the search parameters used by recruiters when searching for candidates.
 */
const searchLogSchema = new mongoose.Schema(
  {
    q: { type: String },
    skills: [{ type: mongoose.Schema.Types.ObjectId, ref: "Skill" }],
    programs: [{ type: mongoose.Schema.Types.ObjectId, ref: "Program" }],
    educations: [{ type: mongoose.Schema.Types.ObjectId, ref: "Education" }],
    employmentType: {
      type: String,
      enum: ["interns", "part-time", "full-time"],
    },
    bookmarked: { type: Boolean },
    newOnly: { type: Boolean },
    anonymous: { type: Boolean },
  },
  { timestamps: true },
);

export type SearchLogType = ModelType<typeof searchLogSchema>;

export default mongoose.model<SearchLogType>("SearchLog", searchLogSchema);
