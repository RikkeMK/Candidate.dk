import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { TimelineItemType } from "~/db/models/Candidate";

export const getCandidateTimelineTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateTimeline",
    description:
      "Get the candidate timeline. Returns JSON with key: timeline (items include index, type, title, place, start, end, description).",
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
    .select("timeline")
    .lean();

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const timeline =
    candidate.timeline?.map((event: TimelineItemType, idx: number) => ({
      index: idx + 1,
      type: event.eventtype,
      title: event.title,
      place: event.place,
      start: event.start,
      end: event.end,
      description: event.description,
    })) ?? [];

  return JSON.stringify({
    timeline: timeline.length > 0 ? timeline : undefined,
  });
}
