import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import type { Route } from "./+types/toggleVisibility";
import { data } from "react-router";
import { getUserData } from "~/services/auth.server";
import { objectIdToString } from "~/lib/objectId";

export async function action({ request, params }: Route.ActionArgs) {
  // Get the current user from the session
  const currentUser = await getUserData(request);
  if (!currentUser) {
    return data(
      { success: false, error: "Not authenticated" },
      { status: 401 },
    );
  }

  try {
    // Get the candidate ID from params
    const candidateId = params.id;

    // Get the visibility value from the form data
    const formData = await request.formData();
    const visible = formData.get("visible") === "true";

    // First find the candidate to check permissions
    const candidate = await Candidate.findById(candidateId);

    if (!candidate) {
      throw new Error("Candidate not found");
    }

    // Check if the user has permission to change visibility:
    // Either they are an admin OR they are the owner of this profile
    const isAdmin = currentUser.role === "admin";
    const isOwner =
      candidate.userId &&
      objectIdToString(candidate.userId) === objectIdToString(currentUser._id);

    if (!isAdmin && !isOwner) {
      return data(
        { success: false, error: "Unauthorized to modify this profile" },
        { status: 403 },
      );
    }

    // Update the visibility of the candidate
    const updatedCandidate = await Candidate.findByIdAndUpdate(
      candidateId,
      { visible },
      { new: true },
    );

    return data({
      success: true,
      visible: updatedCandidate.visible,
    });
  } catch (error) {
    console.error(
      `Error updating visibility for candidate ${params.id}:`,
      error,
    );

    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";

    return data({ success: false, error: errorMessage }, { status: 400 });
  }
}
