import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import { getUserData } from "~/services/auth.server";
import type { Route } from "./+types/deleteBookmark";

export async function action({ request, params }: Route.ActionArgs) {
  const candidateId = params.id;

  const recruiter = await getUserData(request);

  if (!recruiter) {
    return { error: "You must be logged in to bookmark candidates" };
  }

  console.log("Candidate ID:", candidateId);
  console.log("Recruiter ID:", recruiter._id);

  // Find the candidate to ensure it exists
  const candidate = await Candidate.findById(candidateId);
  if (!candidate) {
    console.log("Candidate not found");
    return { error: "Candidate not found" };
  }

  // Find the recruiter profile for the current user
  const recruiterExist = await Recruiter.findOne({ userId: recruiter._id });
  if (!recruiterExist) {
    console.log("Recruiter profile not found");
    return { error: "Recruiter profile not found" };
  }

  recruiterExist.bookmarkedCandidates =
    recruiterExist.bookmarkedCandidates.filter((bookmarkedCandidateId) => {
      return bookmarkedCandidateId.toString() !== candidateId;
    });

  // Save the updated recruiter profile
  await recruiterExist.save();

  return {
    success: true,
    message: "Candidate removed from bookmarks",
    recruiterId: recruiter._id,
    candidateId: candidateId,
    deletedCount: 1,
  };
}
