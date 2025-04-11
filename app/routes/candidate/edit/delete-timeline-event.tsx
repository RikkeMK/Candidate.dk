import { redirect } from "react-router";
import { getUserFromSession } from "~/services/auth.server";
import Candidate from "~/db/models/Candidate";
import type { Route } from "../+types/candidate";

export async function action({ request, params }: Route.ActionArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  const { id } = params;
  if (!id) {
    throw new Response("Timeline event id not provided", { status: 400 });
  }

  const updatedCandidate = await Candidate.findOneAndUpdate(
    { userId: currentUser._id },
    { $pull: { timeline: { _id: id } } },
    { new: true },
  );

  if (!updatedCandidate) {
    throw new Response("Candidate or timeline event not found", {
      status: 404,
    });
  }

  return redirect("/my-profile/edit-timeline");
}
