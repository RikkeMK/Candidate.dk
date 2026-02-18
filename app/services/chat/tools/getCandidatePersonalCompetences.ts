import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { UserType } from "~/db/models/User";

export const getCandidatePersonalCompetencesTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidatePersonalCompetences",
    description: `Get the personal competences (soft skills) of the candidate. These are personal traits and interpersonal abilities like communication, teamwork, creativity, etc.`,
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
  userId?: Pick<UserType, "firstName" | "lastName">;
  personalCompetences?: PersonalCompetenceType[];
}

export async function getCandidatePersonalCompetences(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("userId personalCompetences")
    .populate("userId", "firstName lastName")
    .populate("personalCompetences", "title")
    .lean()) as CandidatePersonalCompetencesSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const name = [candidate.userId?.firstName, candidate.userId?.lastName]
    .filter(Boolean)
    .join(" ");

  const personalCompetences =
    candidate.personalCompetences
      ?.map((competence) => competence?.title)
      .filter(Boolean) ?? [];

  return JSON.stringify({
    name: name || undefined,
    personalCompetences:
      personalCompetences.length > 0 ? personalCompetences : undefined,
  });
}
