import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";

export const getCandidatePersonalCompetencesTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidatePersonalCompetences",
    description:
      "Get the candidate personal competences (soft skills). Returns JSON with key: personalCompetences.",
    parameters: {
      type: "object",
      properties: {
        candidateId: {
          type: "string",
          description:
            "The unique identifier of the candidate whose personal competences are to be retrieved.",
        },
      },
      required: ["candidateId"],
    },
  },
};

interface CandidatePersonalCompetencesSummary {
  personalCompetences?: PersonalCompetenceType[];
}

export async function getCandidatePersonalCompetences(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("personalCompetences")
    .populate("personalCompetences", "title")
    .lean()) as CandidatePersonalCompetencesSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const personalCompetences =
    candidate.personalCompetences
      ?.map((competence) => competence?.title)
      .filter(Boolean) ?? [];

  return JSON.stringify({
    personalCompetences:
      personalCompetences.length > 0 ? personalCompetences : undefined,
  });
}
