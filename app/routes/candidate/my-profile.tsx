import type { Route } from "./+types/candidate";
import Candidate from "~/db/models/Candidate";
import type { CandidateType } from "~/db/models/Candidate";
import CandidateProfile, {
  type ViewMode,
} from "~/components/candidate-profile/CandidateProfile";
import { getUserFromSession } from "~/services/auth.server";
import { Outlet, redirect } from "react-router";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { UserType } from "~/db/models/User";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";

/*===============================================
=          Profile page for a candidate          =
===============================================*/

export async function loader({ request }: Route.LoaderArgs) {
  const currentUser = await getUserFromSession(request);
  if (!currentUser) {
    return redirect("/signin");
  }

  const candidate = await Candidate.findOne({ userId: currentUser._id })
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .populate<{
      personalCompetences: PersonalCompetenceType[];
    }>("personalCompetences")
    .populate<{ userId: UserType }>("userId")
    .lean();

  if (!candidate) {
    return redirect("/onboarding/candidate-info");
  }

  console.log(candidate);

  return { candidate };
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {
  const { candidate } = loaderData;

  // Use a type assertion to fix the ObjectId type mismatch
  return (
    <div>
      <CandidateProfile
        candidate={candidate as unknown as CandidateType}
        viewMode="owner"
      />
      <Outlet />
    </div>
  );
}
