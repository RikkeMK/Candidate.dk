import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";

export const getCandidateDescriptionTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateDescription",
    description:
      "Get the candidate profile summary. Returns JSON with keys: name, title, description.",
    parameters: {
      type: "object",
      properties: {
        candidateId: {
          type: "string",
          description: "The candidate's ID.",
        },
      },
      required: ["candidateId"],
    },
  },
};

interface CandidateSummary {
  firstName?: string;
  lastName?: string;
  title?: string;
  bio?: string;
  description?: string;
}

export async function getCandidateDescription(candidateId: string) {
  const candidate = (await Candidate.findById(candidateId)
    .select("firstName lastName title bio description")
    .lean()) as CandidateSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const name = [candidate.firstName, candidate.lastName]
    .filter(Boolean)
    .join(" ");
  const summary = candidate.description ?? candidate.bio ?? "";

  return JSON.stringify({
    name: name || undefined,
    title: candidate.title || undefined,
    description: summary || undefined,
  });
}
