import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { SkillType } from "~/db/models/Skill";

export const getCandidateSkillsTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateSkills",
    description:
      "Get candidate technical and professional skills. Returns JSON with key: skills.",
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
  skills?: SkillType[];
}

export async function getCandidateSkills(candidateId: string): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("skills")
    .populate("skills", "title")
    .lean()) as CandidateSkillsSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const skills =
    candidate.skills?.map((skill) => skill?.title).filter(Boolean) ?? [];

  return JSON.stringify({
    skills: skills.length > 0 ? skills : undefined,
  });
}
