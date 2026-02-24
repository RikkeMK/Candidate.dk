import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Recruiter from "~/db/models/Recruiter";

export const getRecruiterInternDescriptionTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getRecruiterInternDescription",
    description:
      "Get the recruiter internship profile description. Returns JSON with key: internDescription.",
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

interface RecruiterInternInfo {
  internDescription?: string;
}

export async function getRecruiterInternDescription(recruiterId: string) {
  const recruiter = (await Recruiter.findById(recruiterId)
    .select("internDescription")
    .lean()) as RecruiterInternInfo | null;

  if (!recruiter) {
    return JSON.stringify({ error: "Recruiter not found" });
  }

  return JSON.stringify({
    internDescription: recruiter.internDescription || undefined,
  });
}
