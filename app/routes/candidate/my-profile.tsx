import { useFetcher, Link } from "react-router";
import { useState, useEffect } from "react";
import { LoaderCircle } from "lucide-react";
import ChatBox from "~/components/Chatbot/ChatBox";
import Candidate from "~/db/models/Candidate";
import type { CandidateType } from "~/db/models/Candidate";
import Language from "~/db/models/Language";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import { requireCandidate } from "~/services/auth.server";
import { Outlet, redirect } from "react-router";
import { getMistralChatCompletion } from "~/services/mistral/mistral-handler";
import { objectIdToString } from "~/lib/objectId";
import { getTheme } from "~/utils/chatThemes";
import Markdown from "react-markdown";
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

// Define types for lean documents
type LeanLanguage = {
  _id: any;
  title: string;
  createdAt: Date;
  updatedAt: Date;
};

// Use the existing PopulatedCandidateType from CandidateProfile
import type { PopulatedCandidateType } from "~/components/candidate-profile/CandidateProfile";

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

  // Fetch all languages from database
  const allLanguages = (await Language.find().lean()) as LeanLanguage[];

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

  return { candidate, similarCandidates, allLanguages };
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {
  const { candidate, similarCandidates } = loaderData;
  const fetcher = useFetcher();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [selectedTheme, setSelectedTheme] = useState("default-blue");

  // Load saved theme preference
  useEffect(() => {
    const savedTheme = localStorage.getItem("chatbot-theme");
    if (savedTheme) {
      setSelectedTheme(savedTheme);
    }
  }, []);

  // Listen for theme changes
  useEffect(() => {
    const handleStorageChange = () => {
      const savedTheme = localStorage.getItem("chatbot-theme");
      if (savedTheme) {
        setSelectedTheme(savedTheme);
      }
    };

    // Listen for changes within the same tab
    window.addEventListener("storage", handleStorageChange);

    // Also listen for custom events (for same-tab changes)
    const handleThemeChange = (event: CustomEvent) => {
      setSelectedTheme(event.detail.theme);
    };

    window.addEventListener("themeChanged", handleThemeChange as EventListener);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener(
        "themeChanged",
        handleThemeChange as EventListener,
      );
    };
  }, []);

  // Get current theme
  const currentTheme = getTheme(selectedTheme);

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
        similarCandidates={similarCandidates} // TODO: fix this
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
        allLanguages={loaderData.allLanguages}
      >
        {/* Render messages with dynamic theming */}
        {messages.map((message, index) =>
          message.type === "user" ? (
            <div
              key={index}
              className="mb-3 ml-auto w-fit max-w-10/12 rounded-lg p-3 text-white"
              style={{ backgroundColor: currentTheme.colors.accent }}
            >
              <p className="text-sm">{message.text}</p>
            </div>
          ) : (
            <div
              key={index}
              className="bg-gray mr-auto mb-3 w-10/12 rounded-lg p-3 [&>h1]:mt-4 [&>h1]:mb-3 [&>h1]:text-lg [&>h1]:font-bold [&>h1]:text-gray-900 [&>h1:first-child]:mt-0 [&>h2]:mt-3 [&>h2]:mb-2 [&>h2]:text-base [&>h2]:font-semibold [&>h2]:text-gray-800 [&>li]:text-sm [&>li]:leading-relaxed [&>ol]:mb-3 [&>ol]:ml-4 [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:text-sm [&>ol]:text-gray-700 [&>p]:mb-3 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-gray-700 [&>strong]:font-semibold [&>strong]:text-gray-900 [&>ul]:mb-3 [&>ul]:ml-4 [&>ul]:list-disc [&>ul]:space-y-1 [&>ul]:text-sm [&>ul]:text-gray-700"
              style={{
                backgroundColor: currentTheme.colors.secondary,
                color: currentTheme.colors.text,
              }}
            >
              <Markdown>{message.text}</Markdown>

              {message.candidates && message.candidates.length > 0 && (
                <div className="mt-2 pt-2">
                  <div className="mt-1 space-y-1">
                    {message.candidates.map((candidate) => (
                      <Link
                        to={`/candidates/${objectIdToString(candidate._id)}`}
                        key={objectIdToString(candidate._id)}
                      >
                        <div
                          className="mb-2 flex gap-2 rounded p-2 text-xs transition-colors"
                          style={{
                            backgroundColor: currentTheme.colors.primary,
                            borderColor: currentTheme.colors.border,
                          }}
                          onMouseEnter={(e) => {
                            e.currentTarget.style.backgroundColor =
                              currentTheme.colors.hover;
                          }}
                          onMouseLeave={(e) => {
                            e.currentTarget.style.backgroundColor =
                              currentTheme.colors.primary;
                          }}
                        >
                          <img
                            src={candidate.avatar}
                            alt={`${candidate.firstName} ${candidate.lastName}`}
                            className="h-8 w-8 rounded-full object-cover"
                          />
                          <div className="">
                            <p
                              className="text-sm font-semibold"
                              style={{ color: currentTheme.colors.text }}
                            >
                              {candidate.firstName} {candidate.lastName}
                            </p>
                            <p
                              className=""
                              style={{ color: currentTheme.colors.muted }}
                            >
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
          <LoaderCircle
            className="h-4 w-4 animate-spin"
            style={{ color: currentTheme.colors.accent }}
          />
        )}
      </ChatBox>
    </div>
  );
}

export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const message = formData.get("message") as string;
  const language = (formData.get("language") as string) || "english";

  try {
    const chatResponse = await getMistralChatCompletion(
      message,
      request,
      language,
    );

    // Extract the assistant's message from the Mistral response
    const assistantMessage =
      chatResponse?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't process your request.";

    return {
      response: chatResponse?.choices?.[0]?.message?.content,
      assistantMessage,
    };
  } catch (error) {
    console.error("Error getting chat completion:", error);
    return { error: "Failed to get response from assistant" };
  }
}
