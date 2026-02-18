import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { EducationType } from "~/db/models/Education";
import type { UserType } from "~/db/models/User";

export const getCandidateEducationTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateEducation",
    description: `Get the education of the candidate. The education is represented by the candidate's educationId field, which references an Education document with a title.`,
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
  userId?: Pick<UserType, "firstName" | "lastName">;
  educationId?: Pick<EducationType, "title"> | null;
  description?: string;
}

export async function getCandidateEducation(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("userId educationId description")
    .populate("userId", "firstName lastName")
    .populate("educationId", "title")
    .lean()) as CandidateEducationSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const name = [candidate.userId?.firstName, candidate.userId?.lastName]
    .filter(Boolean)
    .join(" ");
  const educationTitle = candidate.educationId?.title ?? "";
  const summary = candidate.description ?? "";

  return JSON.stringify({
    name: name || undefined,
    education: educationTitle || undefined,
    description: summary || undefined,
  });
}
