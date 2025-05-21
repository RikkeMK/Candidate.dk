import { useFetcher, Link } from "react-router";
import { useState, useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import ChatBox from "~/components/Chatbot/ChatBox";
import Candidate from "~/db/models/Candidate";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import { requireCandidate } from "~/services/auth.server";
import { Outlet, redirect } from "react-router";
import { getMistralChatCompletion } from "~/services/mistral/mistral-handler";
import { objectIdToString } from "~/lib/objectId";
import type { ChatMessage } from "~/layouts/appLayout";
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
  const fetcher = useFetcher();
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Update messages when fetcher data changes
  useEffect(() => {
    if (fetcher.data?.response) {
      const assistantMessage: ChatMessage = {
        type: "assistant",
        text: fetcher.data.response,
        candidates: fetcher.data.similarCandidates || [],
      };

      setMessages((prevMessages) => [...prevMessages, assistantMessage]);
    }
  }, [fetcher.data]);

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
        placeholder="Type your message..."
        action="/my-profile"
        fetcher={fetcher}
        setMessages={setMessages}
      >
        {/* Render messages directly here */}
        {messages.map((message, index) =>
          message.type === "user" ? (
            <div
              key={index}
              className="bg-blue mb-3 ml-auto w-fit max-w-10/12 rounded-lg p-3 text-white"
            >
              <p className="text-sm">{message.text}</p>
            </div>
          ) : (
            <div
              key={index}
              className="bg-gray mr-auto mb-3 w-10/12 rounded-lg p-3"
            >
              <p className="text-sm">{message.text}</p>

              {message.candidates && message.candidates.length > 0 && (
                <div className="mt-2 pt-2">
                  <div className="mt-1 space-y-1">
                    {message.candidates.map((candidate) => (
                      <Link
                        to={`/candidates/${objectIdToString(candidate._id)}`}
                        key={objectIdToString(candidate._id)}
                      >
                        <div className="mb-2 flex gap-2 rounded bg-white p-2 text-xs">
                          <img
                            src={candidate.avatar}
                            alt={`${candidate.firstName} ${candidate.lastName}`}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                          <div className="">
                            <p className="text-sm font-semibold">
                              {candidate.firstName} {candidate.lastName}
                            </p>
                            <p className="text-black/50">
                              {candidate.education}
                            </p>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ),
        )}
        {fetcher.state === "submitting" && (
          <LoaderCircle className="text-blue h-4 w-4 animate-spin" />
        )}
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
    // Get current user and candidate
    const currentUser = await requireCandidate(request);
    const candidate = await Candidate.findOne({ userId: currentUser._id })
      .populate<{ educationId: EducationType }>("educationId")
      .populate<{ skills: SkillType[] }>("skills")
      .populate<{ programs: ProgramType[] }>("programs")
      .populate<{
        personalCompetences: PersonalCompetenceType[];
      }>("personalCompetences")
      .lean();

    // Prepare userData and candidateData for the handler
    const userData = {
      firstName: currentUser.firstName,
      lastName: currentUser.lastName,
      email: currentUser.email,
      role: currentUser.role,
    };

    const candidateData = candidate
      ? {
          education: candidate.educationId?.title,
          skills: candidate.skills?.map((s) => ({ title: s.title })),
          programs: candidate.programs?.map((p) => ({ title: p.title })),
          personalCompetences: candidate.personalCompetences?.map((pc) => ({
            title: pc.title,
          })),
          description: candidate.description,
          seeking: candidate.seeking,
          city: candidate.city,
          age: candidate.age,
        }
      : undefined;

    const chatResponse = await getMistralChatCompletion(
      message,
      userData,
      candidateData,
    );

    // Extract the assistant's message from the Mistral response
    const assistantMessage =
      chatResponse?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't process your request.";

    return {
      response: assistantMessage,
    };
  } catch (error) {
    console.error("Error getting chat completion:", error);
    return { error: "Failed to get response from assistant" };
  }
}
