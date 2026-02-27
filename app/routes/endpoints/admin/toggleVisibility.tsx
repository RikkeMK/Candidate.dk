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
    // Get the ID from params
    const id = params.id;

    // Get the visibility value from the form data
    const formData = await request.formData();
    const visible = formData.get("visible") === "true";

    // Find both candidate and recruiter to check which one exists
    const candidate = await Candidate.findById(id);
    const recruiter = await Recruiter.findById(id);

    // If neither exists, return an error
    if (!candidate && !recruiter) {
      throw new Error("Profile not found");
    }

    // Check if the user has permission to change visibility:
    // Either they are an admin OR they are the owner of this profile
    const isAdmin = currentUser.role === "admin";

    // Handle candidate visibility
    if (candidate) {
      const isOwner =
        candidate.userId &&
        objectIdToString(candidate.userId) ===
          objectIdToString(currentUser._id);

      if (!isAdmin && !isOwner) {
        return data(
          { success: false, error: "Unauthorized to modify this profile" },
          { status: 403 },
        );
      }

      // Update the visibility of the candidate
      const updatedCandidate = await Candidate.findByIdAndUpdate(
        id,
        { visible },
        { new: true },
      );

      return data({
        success: true,
        visible: updatedCandidate?.visible ?? false,
      });
    }

    // Handle recruiter visibility (only if no candidate exists)
    if (recruiter) {
      const isOwner =
        recruiter.userId &&
        objectIdToString(recruiter.userId) ===
          objectIdToString(currentUser._id);

      if (!isAdmin && !isOwner) {
        return data(
          { success: false, error: "Unauthorized to modify this profile" },
          { status: 403 },
        );
      }

      // Update the visibility of the recruiter
      const updatedRecruiter = await Recruiter.findByIdAndUpdate(
        id,
        { visible },
        { new: true },
      );

      return data({
        success: true,
        visible: updatedRecruiter?.visible ?? false,
      });
    }
  } catch (error) {
    console.error(`Error updating visibility for profile ${params.id}:`, error);

    const errorMessage =
      error instanceof Error ? error.message : "An unknown error occurred";

    return data({ success: false, error: errorMessage }, { status: 400 });
  }
}
