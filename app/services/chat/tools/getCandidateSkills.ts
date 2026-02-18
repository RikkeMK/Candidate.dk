import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { SkillType } from "~/db/models/Skill";
import type { UserType } from "~/db/models/User";

export const getCandidateSkillsTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateSkills",
    description: `Get the skills of the candidate. Skills are technical and professional abilities that the candidate has listed on their profile.`,
    parameters: {
      type: "object",
      properties: {
        candidateId: {
          type: "string",
          description:
            "The unique identifier of the candidate whose skills are to be retrieved.",
        },
      },
      required: ["candidateId"],
    },
  },
};

interface CandidateSkillsSummary {
  userId?: Pick<UserType, "firstName" | "lastName">;
  skills?: SkillType[];
}

export async function getCandidateSkills(candidateId: string): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("userId skills")
    .populate("userId", "firstName lastName")
    .populate("skills", "title")
    .lean()) as CandidateSkillsSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const name = [candidate.userId?.firstName, candidate.userId?.lastName]
    .filter(Boolean)
    .join(" ");

  const skills =
    candidate.skills?.map((skill) => skill?.title).filter(Boolean) ?? [];

  return JSON.stringify({
    name: name || undefined,
    skills: skills.length > 0 ? skills : undefined,
  });
}
