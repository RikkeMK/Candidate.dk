import type { Tool } from "@mistralai/mistralai/models/components";
import { ToolTypes } from "@mistralai/mistralai/models/components";
import Candidate from "~/db/models/Candidate";
import type { TimelineItemType } from "~/db/models/Candidate";
import type { UserType } from "~/db/models/User";

export const getCandidateExperienceTool: Tool = {
  type: ToolTypes.Function,
  function: {
    name: "getCandidateExperience",
    description: `Get the experience timeline of the candidate. This includes their work experience, education history, and volunteer activities with dates and descriptions.`,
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
  userId?: Pick<UserType, "firstName" | "lastName">;
  timeline?: TimelineItemType[];
  city?: string;
  age?: number;
}

export async function getCandidateExperience(
  candidateId: string,
): Promise<string> {
  const candidate = (await Candidate.findById(candidateId)
    .select("userId timeline city age")
    .populate("userId", "firstName lastName")
    .lean()) as CandidateExperienceSummary | null;

  if (!candidate) {
    return JSON.stringify({ error: "Candidate not found" });
  }

  const name = [candidate.userId?.firstName, candidate.userId?.lastName]
    .filter(Boolean)
    .join(" ");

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
    name: name || undefined,
    city: candidate.city || undefined,
    age: candidate.age || undefined,
    timeline: timeline.length > 0 ? timeline : undefined,
  });
}
