import { Outlet, redirect } from "react-router";
import Candidate from "~/db/models/Candidate";
import Language from "~/db/models/Language";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import type { PopulatedCandidateType } from "~/components/candidate-profile/CandidateProfile";
import Chat from "~/components/Chatbot/Chat";
import { requireCandidate } from "~/services/auth.server";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { UserType } from "~/db/models/User";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { LanguageType } from "~/db/models/Language";
import type { Route } from "./+types/my-profile";

/*===============================================
=          Profile page for a candidate          =
===============================================*/

export async function loader({ request }: Route.LoaderArgs) {
  const currentUser = await requireCandidate(request);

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

  // Fetch all languages from database
  const allLanguages = await Language.find().lean();

  // Manually map candidate language IDs to language objects
  const candidateLanguages = candidate.languages
    ? allLanguages.filter((lang) =>
        candidate.languages.includes(lang._id as string),
      )
    : [];

  // Attach languages to candidate object
  const candidateWithLanguages = {
    ...candidate,
    languages: candidateLanguages as LanguageType[],
  };

  // Get all candidate IDs with matching skills, sorted by most skills in common
  const candidateSkillIds = candidate.skills.map((skill) => skill._id);
  const candidatesWithMatchingSkills = await Candidate.aggregate([
    {
      $match: {
        _id: { $ne: candidate._id },
        skills: { $in: candidateSkillIds },
      },
    },
    {
      $addFields: {
        matchingSkillsCount: {
          $size: { $setIntersection: ["$skills", candidateSkillIds] },
        },
      },
    },
    { $sort: { matchingSkillsCount: -1 } },
    { $limit: 5 },
    { $project: { _id: 1 } },
  ]);

  const candidateIds = candidatesWithMatchingSkills.map((c) => c._id);
  const similarCandidates = await Candidate.find(
    { _id: { $in: candidateIds } },
    { _id: 1 },
  )
    .populate<{ userId: UserType }>("userId")
    .populate<{ educationId: EducationType }>("educationId")
    .sort({ _id: 1 })
    .lean();

  similarCandidates.sort(
    (a, b) =>
      candidateIds.findIndex((id) => id.equals(a._id)) -
      candidateIds.findIndex((id) => id.equals(b._id)),
  );

  return { candidate: candidateWithLanguages, similarCandidates, allLanguages };
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {
  const { candidate, similarCandidates } = loaderData;
  const candidateData = candidate as unknown as PopulatedCandidateType;
  const similarCandidatesData = similarCandidates as unknown as Pick<
    PopulatedCandidateType,
    "_id" | "userId" | "educationId"
  >[];

  return (
    <div>
      <CandidateProfile
        candidate={candidateData}
        similarCandidates={similarCandidatesData} // TODO: fix this
        viewMode="owner"
      />
      <Chat mode="candidate" />
      <Outlet />
    </div>
  );
}
