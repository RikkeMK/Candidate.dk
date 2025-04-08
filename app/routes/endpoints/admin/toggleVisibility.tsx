import Candidate from "~/db/models/Candidate";
import type { Route } from "./+types/toggleVisibility";
import { data } from "react-router";

export async function action({ request, params }: Route.ActionArgs) {
  const candidateId = params.id;
  const formData = await request.formData();
  try {
    const visible = formData.get("visible") === "true";
    // Update the visibility of the candidate
    const updatedCandidate = await Candidate.findByIdAndUpdate(
      candidateId,
      { visible },
      { new: true },
    );

    if (!updatedCandidate) {
      throw new Error("Candidate not found");
    }

    return { success: true };
  } catch (error) {
    console.error(`Error updating visibility for candidate ${candidateId} by admin:`, error);

    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";

    return data(
      { success: false, error: errorMessage },
      {
        status: 400,
      },
    );
  }
}
