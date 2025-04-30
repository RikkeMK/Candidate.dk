import mongoose from "mongoose";
import { getUser } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import type { Route } from "./+types/toggleBookmark";

export async function action({ request, params }: Route.ActionArgs) {
  console.log("Toggle Bookmark Action");
  // Get the candidate ID from the URL params
  const { id } = params;
  if (!id) {
    return Response.json(
      { errorMessage: "Candidate ID is required" },
      { status: 400 },
    );
  }

  try {
    // Get the current user
    const user = await getUser(request);
    if (!user) {
      return Response.json(
        { errorMessage: "You must be logged in to bookmark candidates" },
        { status: 401 },
      );
    }

    // Check if user is a recruiter
    const recruiter = await Recruiter.findOne({ userId: user._id });
    if (!recruiter) {
      return Response.json(
        { errorMessage: "Only recruiters can bookmark candidates" },
        { status: 403 },
      );
    }

    // Verify the candidate exists
    const candidate = await Candidate.findById(id);
    if (!candidate) {
      return Response.json(
        { errorMessage: "Candidate not found" },
        { status: 404 },
      );
    }

    // Check if already bookmarked
    const isBookmarked = recruiter.bookmarkedCandidates.some(
      (bookmarkId) => bookmarkId.toString() === id,
    );

    if (isBookmarked) {
      // Remove the bookmark
      await Recruiter.findByIdAndUpdate(recruiter._id, {
        $pull: { bookmarkedCandidates: id },
      });
    } else {
      // Add the bookmark
      await Recruiter.findByIdAndUpdate(recruiter._id, {
        $addToSet: { bookmarkedCandidates: id },
      });
    }

    // Return success with the updated bookmark state
    return Response.json({
      ok: true,
      isBookmarked: !isBookmarked,
    });
  } catch (error) {
    console.error("Error toggling bookmark:", error);
    return Response.json(
      { errorMessage: "Failed to update bookmark" },
      { status: 500 },
    );
  }
}
