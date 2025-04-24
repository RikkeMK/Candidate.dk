import Candidate from "~/db/models/Candidate";
import type { Route } from "./+types/toggleVisibility";
import { data } from "react-router";
import { requireAdmin } from "~/services/auth.server";

export async function action({ request, params }: Route.ActionArgs) {
  try {
    // Get the current user from the session. If not admin, redirect
    await requireAdmin(request);

    // Proceed with the visibility toggle
    const candidateId = params.id;
    const formData = await request.formData();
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
    console.error(
      `Error updating visibility for candidate ${params.id} by admin:`,
      error,
    );

    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";

    return data({ success: false, error: errorMessage }, { status: 400 });
  }
}
