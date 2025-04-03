import type { EducationType } from "~/db/models/Education";
import type { UserType } from "~/db/models/User";
import type { Route } from "./+types/candidate";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import Candidate from "~/db/models/Candidate";
import { getUserFromSession } from "~/services/auth.server";
import { redirect } from "react-router";

/*===============================================
=          Profile page for a candidate          =
===============================================*/

export async function loader({ params, request }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }
  const candidate = await Candidate.findById(params.id)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ userId: UserType }>("userId")
    .lean();

  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  const isOwner =
    currentUser._id === (candidate.userId as any)?._id?.toString();

  return { candidate };
}

export default function ProfileLayout({ loaderData }: Route.ComponentProps) {
  const { candidate } = loaderData;

  return (
    <>
      <CandidateProfile candidate={candidate} viewMode="public" />
    </>
  );
}
