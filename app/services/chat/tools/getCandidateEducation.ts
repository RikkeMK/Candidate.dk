import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { EducationType } from "~/db/models/Education";

export const getCandidateEducationTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateEducation",
    description:
      "Get the candidate education title. Returns JSON with key: education.",
    parameters: {
      type: "object",
      properties: {
        candidateId: {
          type: "string",
          description:
            "The unique identifier of the candidate whose education is to be retrieved.",
        },
      },
      required: ["candidateId"],
    },
  },
};

interface CandidateEducationSummary {
  educationId?: Pick<EducationType, "title"> | null;
}

export async function getCandidateEducation(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("educationId")
    .populate("educationId", "title")
    .lean()) as CandidateEducationSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const educationTitle = candidate.educationId?.title ?? "";

  return JSON.stringify({
    education: educationTitle || undefined,
  });
}
