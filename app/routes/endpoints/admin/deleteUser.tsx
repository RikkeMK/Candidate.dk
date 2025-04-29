import User from "~/db/models/User";
import Candidate from "~/db/models/Candidate";
import Recruiter from "~/db/models/Recruiter";
import type { Route } from "../../admin/+types/candidates";
import { requireAdmin } from "~/services/auth.server";
import mongoose from "mongoose";

export async function action({ request, params }: Route.ActionArgs) {
  await requireAdmin(request);
  const userId = params.id;
  console.log("Deleting user and profile for userId:", userId);

  const session = await mongoose.startSession();
  session.startTransaction();

  try {
    // Try to delete a candidate profile if it exists
    const candidateResult = await Candidate.deleteOne({
      userId: userId,
    }).session(session);
    console.log("Candidate deletion result:", candidateResult);

    // Try to delete a recruiter profile if it exists
    const recruiterResult = await Recruiter.deleteOne({
      userId: userId,
    }).session(session);
    console.log("Recruiter deletion result:", recruiterResult);

    // Delete the user
    const userResult = await User.deleteOne({ _id: userId }).session(session);
    console.log("User deletion result:", userResult);

    await session.commitTransaction();
    session.endSession();
    return {
      success: true,
      userDeleted: userResult.deletedCount > 0,
      candidateDeleted: candidateResult.deletedCount > 0,
      recruiterDeleted: recruiterResult.deletedCount > 0,
    };
  } catch (error) {
    await session.abortTransaction();
    session.endSession();
    console.error("Error during deletion:", error);
    return {
      success: false,
      error: error instanceof Error ? error.message : String(error),
    };
  }
}
