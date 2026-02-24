import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Recruiter from "~/db/models/Recruiter";

export const getRecruiterDescriptionTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getRecruiterDescription",
    description:
      "Get recruiter profile summary. Returns JSON with keys: companyName, jobTitle, description.",
    parameters: {
      type: "object",
      properties: {
        recruiterId: {
          type: "string",
          description: "The recruiter's ID.",
        },
      },
      required: ["recruiterId"],
    },
  },
};

interface RecruiterSummary {
  companyName?: string;
  jobTitle?: string;
  description?: string;
}

export async function getRecruiterDescription(recruiterId: string) {
  const recruiter = (await Recruiter.findById(recruiterId)
    .select("companyName jobTitle description")
    .lean()) as RecruiterSummary | null;

  if (!recruiter) {
    return JSON.stringify({ error: "Recruiter not found" });
  }

  return JSON.stringify({
    companyName: recruiter.companyName || undefined,
    jobTitle: recruiter.jobTitle || undefined,
    description: recruiter.description || undefined,
  });
}
