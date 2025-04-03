import type { Route } from "./+types/candidate";
import Candidate from "~/db/models/Candidate";
import type { CandidateType } from "~/types/candidate";
import CandidateProfile, {
  type ViewMode,
} from "~/components/candidate-profile/CandidateProfile";
import { getUserFromSession } from "~/services/auth.server";
import { Outlet, redirect } from "react-router";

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

  // Always set view mode to owner since this is the user's own profile
  const viewMode: ViewMode = "owner";

  return { candidate, viewMode };
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {
  const { candidate, viewMode } = loaderData;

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
