import type { EducationType } from "~/db/models/Education";
import type { UserType } from "~/db/models/User";
import type { SkillType } from "~/db/models/Skill";
import type { Route } from "./+types/candidate";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import Candidate, { type PromptType } from "~/db/models/Candidate";
import { requireUser } from "~/services/auth.server";
import type { ProgramType } from "~/db/models/Program";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { LanguageType } from "~/db/models/Language";
import { data } from "react-router";

/*===============================================
=          Profile page for a candidate          =
===============================================*/

export async function loader({ params, request }: Route.LoaderArgs) {
  const currentUser = await requireUser(request);

  const candidate = await Candidate.findById(params.id)
    .populate<{ prompts: PromptType[] }>("prompts.question")
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .populate<{
      personalCompetences: PersonalCompetenceType[];
    }>("personalCompetences")
    .populate<{ userId: UserType }>("userId")
    .populate<{ languages: LanguageType[] }>("languages")
    .lean();

  if (!candidate) {
    throw new Response("The requested candidate cannot be found.", {
      status: 404,
      statusText: "Candidate not found",
    });
  }

  if (candidate.blocked === true) {
    throw new Response("This profile does not exist", {
      status: 404,
      statusText: "Candidate not found",
    });
  }

  const isOwner =
    candidate.userId._id.toString() === currentUser._id.toString();
  const isAdmin = currentUser.role === "admin";

  if (candidate.visible === false && !isOwner && !isAdmin) {
    throw new Response("This profile does not exist", {
      status: 404,
      statusText: "Candidate not found",
    });
  }

  const similarCandidates = await Candidate.find({
    visible: true,
    blocked: false,
    _id: { $ne: candidate._id },
    skills: { $in: candidate.skills },
  })
    .select("_id")
    .populate<{ userId: UserType }>("userId")
    .populate<{ educationId: EducationType }>("educationId")
    .limit(5)
    .lean();

  const shuffledSimilarCandidates = similarCandidates.sort(
    () => Math.random() - 0.5,
  );

  return {
    candidate,
    similarCandidates: shuffledSimilarCandidates,
    currentUser,
  };
}

export default function ProfileLayout({ loaderData }: Route.ComponentProps) {
  const { candidate, similarCandidates, currentUser } = loaderData;
  return (
    <>
      <CandidateProfile
        candidate={candidate}
        similarCandidates={similarCandidates}
        skills={candidate.skills}
        programs={candidate.programs}
        personalCompetences={candidate.personalCompetences}
        education={candidate.educationId}
        viewMode="public"
        currentUser={currentUser}
      />
    </>
  );
}

export { ErrorBoundary } from "~/root";
