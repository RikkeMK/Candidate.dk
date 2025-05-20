import Candidate from "~/db/models/Candidate";
import CandidateProfile, {
  type ViewMode,
} from "~/components/candidate-profile/CandidateProfile";
import { requireCandidate } from "~/services/auth.server";
import { Outlet, redirect } from "react-router";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { UserType } from "~/db/models/User";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { Route } from "./+types/my-profile";
import type { LanguageType } from "~/db/models/Language";
import { type PromptType } from "~/db/models/Prompt";
import ChatBox from "~/components/Chatbot/ChatBox";
import { getMistralChatCompletion } from "~/services/mistral/mistral-handler";
import { ChatMessages } from "~/components/Chatbot/ChatMessages";

/*===============================================
=          Profile page for a candidate          =
===============================================*/

export async function loader({ request }: Route.LoaderArgs) {
  const currentUser = await requireCandidate(request);

  const chatResponse = await getMistralChatCompletion();

  console.log(chatResponse);

  const candidate = await Candidate.findOne({ userId: currentUser._id })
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
    return redirect("/onboarding/candidate-info");
  }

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

  return { candidate, similarCandidates };
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {
  const { candidate, similarCandidates } = loaderData;

  return (
    <div>
      <CandidateProfile
        candidate={candidate}
        similarCandidates={similarCandidates}
        viewMode="owner"
      />
      <Outlet />

      <ChatBox
        isCandidateMode={true}
        title="Candidate Coach"
        avatar="/path/to/avatar.png"
        placeholder="Type your message..."
        action="/my-profile"
      >
        <ChatMessages />
      </ChatBox>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const message = formData.get("message") as string;

  if (!message) {
    return { error: "Message is required" };
  }

  try {
    const chatResponse = await getMistralChatCompletion(message);

    // Extract the assistant's message from the Mistral response
    const assistantMessage =
      chatResponse?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't process your request.";

    return { response: assistantMessage };
  } catch (error) {
    console.error("Error getting chat completion:", error);
    return { error: "Failed to get response from assistant" };
  }
}
export { ErrorBoundary } from "~/root";
