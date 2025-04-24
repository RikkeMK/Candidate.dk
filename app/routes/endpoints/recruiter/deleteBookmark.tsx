import Candidate from "~/db/models/Candidate";
import type { Route } from "./+types/deleteBookmark";
import { getUserData } from "~/services/auth.server";
import Recruiter from "~/db/models/Recruiter";
import { Types } from "mongoose";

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

  console.log("Recruiter profile found:", recruiterExist);

  // Remove the candidate from bookmarks
  const response = await Recruiter.updateOne(
    { _id: recruiter._id },
    {
      $pull: { bookmarkedCandidates: new Types.ObjectId(candidateId) },
    },
    { new: true },
  );
  console.log("Bookmark removed:", response);

  return response;
}
