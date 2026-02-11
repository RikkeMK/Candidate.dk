import { Outlet, redirect } from "react-router";
import { useState, useEffect, useRef } from "react";
import ChatBox from "~/components/Chatbot/ChatBox";
import Candidate from "~/db/models/Candidate";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import type { PopulatedCandidateType } from "~/components/candidate-profile/CandidateProfile";
import { requireCandidate } from "~/services/auth.server";
import { getTheme } from "~/utils/chatThemes";
import CandidateChatMessages from "~/components/Chatbot/CandidateChatMessages";
import { useFetcher } from "react-router";
import type { ChatMessage } from "~/layouts/appLayout";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { UserType } from "~/db/models/User";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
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
    .populate("languages")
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
  const candidateData = candidate as unknown as PopulatedCandidateType;
  const similarCandidatesData = similarCandidates as unknown as Pick<
    PopulatedCandidateType,
    "_id" | "userId" | "educationId"
  >[];
  const fetcher = useFetcher();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const chatContainerRef = useRef<HTMLDivElement>(null); // Ref for scrolling

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };
  const currentTheme = getTheme("default-blue");

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const isLoading = fetcher.state !== "idle";

  return (
    <div>
      <CandidateProfile
        candidate={candidateData}
        similarCandidates={similarCandidatesData} // TODO: fix this
        viewMode="owner"
      />
      <Outlet />
      <ChatBox
        mode="candidate"
        fetcher={fetcher}
        setMessages={setMessages}
        messages={messages}
      >
        <div
          ref={chatContainerRef}
          className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4"
        >
          <CandidateChatMessages messages={messages} isLoading={isLoading} />
        </div>
      </ChatBox>
    </div>
  );
}
export async function action() {
  return Response.json({ error: "Streaming-only endpoint" }, { status: 405 });
}
