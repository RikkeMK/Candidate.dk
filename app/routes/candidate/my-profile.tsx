import type { Route } from "./+types/candidate";
import Candidate from "~/db/models/Candidate";
import type { CandidateType } from "~/db/models/Candidate";
import CandidateProfile, {
  type ViewMode,
} from "~/components/candidate-profile/CandidateProfile";
import { getUserFromSession } from "~/services/auth.server";
import { Outlet, redirect } from "react-router";

/*===============================================
=          Profile page for a candidate          =
===============================================*/

export async function loader({ request }: Route.LoaderArgs) {
  // Get the current user from the session
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  // Find the candidate profile for the current user
  const candidate = (await Candidate.findOne({ userId: currentUser._id })
    .populate("educationId")
    .populate("userId")
    .lean()) as CandidateType | null;

  if (!candidate) {
    // If no candidate profile exists, redirect to candidate info page
    return redirect("/onboarding/candidate-info");
  }

  return { candidate };
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {
  const { candidate } = loaderData;

  // Use a type assertion to fix the ObjectId type mismatch
  return (
    <div>
    <CandidateProfile
      candidate={candidate as unknown as CandidateType}
      viewMode={viewMode}
    />
    <Outlet />
    </div>
  );
}
