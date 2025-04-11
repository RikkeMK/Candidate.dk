import Candidate from "~/db/models/Candidate";
import type { Route } from "./+types/toggleVisibility";
import { data, redirect } from "react-router";
import { getUserFromSession } from "~/services/auth.server";
import User from "~/db/models/User";

export async function action({ request, params }: Route.ActionArgs) {
  // Check if the user is authenticated and has admin role
  try {
    // Get the current user from the session
    const user = await getUserFromSession(request);
    if (!user) {
      return redirect("/signin");
    }

    // Check if the user has admin role
    const userData = await User.findById(user._id);
    if (!userData || userData.role !== "admin") {
      return data(
        { success: false, error: "Unauthorized: Admin access required" },
        { status: 403 },
      );
    }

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
