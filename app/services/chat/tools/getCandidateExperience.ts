import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { TimelineItemType } from "~/db/models/Candidate";

export const getCandidateExperienceTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateExperience",
    description:
      "Get the candidate experience timeline. Returns JSON with key: timeline (items include index, type, title, place, period, description).",
    parameters: {
      type: "object",
      properties: {
        candidateId: {
          type: "string",
          description:
            "The unique identifier of the candidate whose experience timeline is to be retrieved.",
        },
      },
      required: ["candidateId"],
    },
  },
};

interface CandidateExperienceSummary {
  timeline?: TimelineItemType[];
}

export async function getCandidateExperience(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("timeline")
    .lean()) as CandidateExperienceSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const timeline =
    candidate.timeline?.map((event, idx) => {
      const start = event?.start
        ? new Date(event.start).toLocaleDateString("en-GB", {
            month: "short",
            year: "numeric",
          })
        : "";
      const end = event?.end
        ? new Date(event.end).toLocaleDateString("en-GB", {
            month: "short",
            year: "numeric",
          })
        : "Present";

      return {
        index: idx + 1,
        type: event?.eventtype || "experience",
        title: event?.title || "Untitled",
        place: event?.place || "Unknown",
        period: `${start} - ${end}`,
        description: event?.description || "",
      };
    }) ?? [];

  return JSON.stringify({
    timeline: timeline.length > 0 ? timeline : undefined,
  });
}
