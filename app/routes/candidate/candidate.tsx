import type { Route } from "./+types/candidate";
import Candidate from "~/db/models/Candidate";
import type { CandidateType } from "~/types/candidate";
import CandidateProfile, {
  type ViewMode,
} from "~/components/candidate-profile/CandidateProfile";
import { getUserFromSession } from "~/services/auth.server";
import { redirect } from "react-router";

export async function loader({ params, request }: Route.LoaderArgs) {
  // Get the current user from the session
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  // Find the requested candidate profile
  const candidate = (await Candidate.findById(params.id)
    .populate("educationId")
    .populate("userId")
    .lean()) as CandidateType | null;

  if (!candidate) {
    throw new Response("Candidate not found", { status: 404 });
  }

  // Check if the current user owns this profile
  // Compare current user ID with the userId reference on the candidate profile
  const isOwner =
    currentUser._id === (candidate.userId as any)?._id?.toString();
  const viewMode: ViewMode = isOwner ? "owner" : "public";

  return { candidate, viewMode };
}

export default function CandidateRoute({ loaderData }: Route.ComponentProps) {
  const { candidate, viewMode } = loaderData;

  // Use a type assertion to fix the ObjectId type mismatch
  return (
    <CandidateProfile
      candidate={candidate as unknown as CandidateType}
      viewMode={viewMode}
    />
  );
}
