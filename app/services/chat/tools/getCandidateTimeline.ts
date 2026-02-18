import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";

export const getCandidateTimelineTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateTimeline",
    description: `Get the timeline of the candidate. The timeline shows the candidate's job experience and education history.`,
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

export async function getCandidateTimeline(candidateId: string) {
  const candidate = await Candidate.findById(candidateId)
    .select("firstName lastName title bio description timeline")
    .lean();

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const name = [candidate.firstName, candidate.lastName]
    .filter(Boolean)
    .join(" ");
  const summary = candidate.description ?? candidate.bio ?? "";

  const timeline =
    candidate.timeline?.map((event: any, idx: number) => ({
      index: idx,
      title: event.title,
      company: event.company,
      startDate: event.startDate,
      endDate: event.endDate,
      description: event.description,
    })) ?? [];

  return JSON.stringify({
    name: name || undefined,
    title: candidate.title || undefined,
    description: summary || undefined,
    timeline,
  });
}
