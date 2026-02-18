import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { ProgramType } from "~/db/models/Program";
import type { UserType } from "~/db/models/User";

export const getCandidateProgramsTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidatePrograms",
    description: `Get the programs (software tools and technologies) that the candidate is proficient in. These are specific software applications or platforms they have experience with.`,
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
  userId?: Pick<UserType, "firstName" | "lastName">;
  programs?: ProgramType[];
}

export async function getCandidatePrograms(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("userId programs")
    .populate("userId", "firstName lastName")
    .populate("programs", "title")
    .lean()) as CandidateProgramsSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const name = [candidate.userId?.firstName, candidate.userId?.lastName]
    .filter(Boolean)
    .join(" ");

  const programs =
    candidate.programs?.map((program) => program?.title).filter(Boolean) ?? [];

  return JSON.stringify({
    name: name || undefined,
    programs: programs.length > 0 ? programs : undefined,
  });
}
