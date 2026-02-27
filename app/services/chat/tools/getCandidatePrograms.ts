import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { ProgramType } from "~/db/models/Program";

export const getCandidateProgramsTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidatePrograms",
    description:
      "Get programs and tools the candidate is proficient in. Returns JSON with key: programs.",
    parameters: {
      type: "object",
      properties: {
        candidateId: {
          type: "string",
          description:
            "The unique identifier of the candidate whose programs are to be retrieved.",
        },
      },
      required: ["candidateId"],
    },
  },
};

interface CandidateProgramsSummary {
  programs?: ProgramType[];
}

export async function getCandidatePrograms(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("programs")
    .populate("programs", "title")
    .lean()) as CandidateProgramsSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const programs =
    candidate.programs?.map((program) => program?.title).filter(Boolean) ?? [];

  return JSON.stringify({
    programs: programs.length > 0 ? programs : undefined,
  });
}
