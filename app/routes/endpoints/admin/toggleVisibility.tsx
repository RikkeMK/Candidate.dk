import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import type { Route } from "./+types/toggleVisibility";
import { data } from "react-router";
import { requireAdmin } from "~/services/auth.server";

export async function action({ request, params }: Route.ActionArgs) {
  // Get the current user from the session. If not admin, redirect
  await requireAdmin(request);

  try {
    // Proceed with the visibility toggle
    const id = params.id;
    const formData = await request.formData();
    const visible = formData.get("visible") === "true";

    // find out if the id is a candidate or recruiter
    const candidate = await Candidate.findById(id);
    const recruiter = await Recruiter.findById(id);
    if (!candidate && !recruiter) {
      throw new Error("User not found");
    }
    if (candidate) {
      // If the id is a candidate, update the candidate
      await Candidate.findByIdAndUpdate(id, {
        visible,
      });
    } else if (recruiter) {
      // If the id is a recruiter, update the recruiter
      await Recruiter.findByIdAndUpdate(id, {
        visible,
      });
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
