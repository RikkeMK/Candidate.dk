import { Outlet, redirect } from "react-router";
import { useState, useEffect, useRef } from "react";
import { LoaderCircle } from "lucide-react";
import ChatBox from "~/components/Chatbot/ChatBox";
import Candidate from "~/db/models/Candidate";
import Language from "~/db/models/Language";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import { requireCandidate } from "~/services/auth.server";
import { getMistralChatCompletionStreamGenerator } from "~/services/mistral/mistral-handler";
import { getTheme } from "~/utils/chatThemes";
import Markdown from "react-markdown";
import type { ChatMessage } from "~/layouts/appLayout";
import type { EducationType } from "~/db/models/Education";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import type { UserType } from "~/db/models/User";
import type { PersonalCompetenceType } from "~/db/models/PersonalCompetences";
import type { LanguageType } from "~/db/models/Language";
import type { CandidatePromptType } from "~/db/models/Candidate";
import type { PromptType } from "~/db/models/Prompt";
import type { Route } from "./+types/my-profile";
import { serialize } from "~/lib/serialize.server";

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
    .populate<{ prompts: (CandidatePromptType & { question: PromptType })[] }>("prompts.question")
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

  return serialize({ candidate, similarCandidates, allLanguages });
}

export default function MyProfileRoute({ loaderData }: Route.ComponentProps) {
  const { candidate, similarCandidates } = loaderData;
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [streamingMessage, setStreamingMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null); // Ref for scrolling

  // State for current language, initialized from localStorage
  const [currentLanguage, setCurrentLanguage] = useState<string>(() => {
    if (typeof window !== "undefined") {
      return localStorage.getItem("chatbot-language") || "english";
    }
    return "english"; // Default for SSR or if window is not defined
  });

  // Effect to update localStorage when currentLanguage state changes
  useEffect(() => {
    if (typeof window !== "undefined") {
      localStorage.setItem("chatbot-language", currentLanguage);
    }
  }, [currentLanguage]);

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };
  const [selectedTheme, setSelectedTheme] = useState("default-blue");

  // Load saved theme preference
  useEffect(() => {
    if (typeof window !== "undefined") {
      const savedTheme = localStorage.getItem("chatbot-theme");
      if (savedTheme) {
        setSelectedTheme(savedTheme);
      }
    }
  }, []);

  // Listen for theme changes from other tabs/windows via storage event
  useEffect(() => {
    if (typeof window === "undefined") return;

    const handleStorageChange = (event: StorageEvent) => {
      if (event.key === "chatbot-theme" && event.newValue) {
        setSelectedTheme(event.newValue);
      }
    };

    window.addEventListener("storage", handleStorageChange);

    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);

  // Callback function to handle theme changes triggered by child components
  const handleThemeSelection = (newTheme: string) => {
    setSelectedTheme(newTheme);
    if (typeof window !== "undefined") {
      localStorage.setItem("chatbot-theme", newTheme);
    }
  };

  // Get current theme
  const currentTheme = getTheme(selectedTheme);

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  const handleStreamingSubmit = async (message: string) => {
    setMessages((prevMessages) => [
      ...prevMessages,
      { type: "user", text: message, candidates: [] },
    ]);
    setIsLoading(true);
    setIsStreaming(false);
    setStreamingMessage("");
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    try {
      const messagesHistory = JSON.stringify([
        ...messages,
        { type: "user", text: message, candidates: [] },
      ]);
      const eventSource = new EventSource(
        `/candidate/my-profile.stream?message=${encodeURIComponent(message)}&language=${encodeURIComponent(currentLanguage)}&messagesHistory=${encodeURIComponent(messagesHistory)}`,
      );
      eventSourceRef.current = eventSource;
      let accumulatedStream = "";
      eventSource.onmessage = (event) => {
        const parsedData = JSON.parse(event.data);
        if (parsedData.error) {
          console.error("SSE Error:", parsedData.error);
          accumulatedStream += `\n\nError: ${parsedData.error}`;
          setStreamingMessage(accumulatedStream);
          setIsLoading(false);
          setIsStreaming(false);
          eventSource.close();
          return;
        }
        if (parsedData.done) {
          const finalAssistantMessage: ChatMessage = {
            type: "assistant",
            text: accumulatedStream,
            candidates: [],
          };
          setMessages((prevMessages) => [
            ...prevMessages,
            finalAssistantMessage,
          ]);
          setStreamingMessage("");
          accumulatedStream = "";
          setIsLoading(false);
          setIsStreaming(false);
          eventSource.close();
          return;
        }
        if (parsedData.content) {
          // First content chunk - switch from loading to streaming
          if (!isStreaming) {
            setIsLoading(false);
            setIsStreaming(true);
          }
          accumulatedStream += parsedData.content;
          setStreamingMessage(accumulatedStream);
        }
      };
      eventSource.onerror = (error) => {
        console.error("EventSource failed:", error);
        accumulatedStream += "\n\nError: Connection failed.";
        setStreamingMessage(accumulatedStream);
        setIsLoading(false);
        setIsStreaming(false);
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
        }
      };
    } catch (error) {
      console.error("Failed to create EventSource:", error);
      setStreamingMessage("Error: Could not connect to streaming service.");
      setIsLoading(false);
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    return () => {
      if (eventSourceRef.current) {
        eventSourceRef.current.close();
      }
    };
  }, []);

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
        setMessages={setMessages}
        onSubmit={handleStreamingSubmit}
        allLanguages={loaderData.allLanguages}
        currentLanguage={currentLanguage}
        onLanguageChange={setCurrentLanguage}
        currentThemeName={selectedTheme}
        onThemeChange={handleThemeSelection}
      >
        <div
          ref={chatContainerRef}
          className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4"
        >
          {messages.map((message: ChatMessage, index: number) =>
            message.type === "user" ? (
              <div
                key={`msg-user-${index}`}
                className="mb-3 ml-auto w-fit max-w-10/12 rounded-lg p-3 text-white"
                style={{ backgroundColor: currentTheme.colors.accent }}
              >
                <p className="text-sm">{message.text}</p>
              </div>
            ) : (
              <div
                key={`msg-assistant-${index}`}
                className="bg-gray mr-auto mb-3 w-10/12 rounded-lg p-3 [&>h1]:mt-4 [&>h1]:mb-3 [&>h1]:text-lg [&>h1]:font-bold [&>h1]:text-gray-900 [&>h1:first-child]:mt-0 [&>h2]:mt-3 [&>h2]:mb-2 [&>h2]:text-base [&>h2]:font-semibold [&>h2]:text-gray-800 [&>li]:text-sm [&>li]:leading-relaxed [&>ol]:mb-3 [&>ol]:ml-4 [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:text-sm [&>ol]:text-gray-700 [&>p]:mb-3 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-gray-700 [&>strong]:font-semibold [&>strong]:text-gray-900 [&>ul]:mb-3 [&>ul]:ml-4 [&>ul]:list-disc [&>ul]:space-y-1 [&>ul]:text-sm [&>ul]:text-gray-700"
              >
                <Markdown>{message.text}</Markdown>
              </div>
            ),
          )}
          {isLoading && !streamingMessage && (
            <div className="bg-gray mr-auto mb-3 flex w-10/12 items-center gap-2 rounded-lg p-3">
              <LoaderCircle className="h-4 w-4 animate-spin text-gray-500" />
              <span className="text-sm text-gray-500">Thinking...</span>
            </div>
          )}
          {isStreaming && streamingMessage && (
            <div
              key="streaming-msg"
              className="bg-gray mr-auto mb-3 w-10/12 rounded-lg p-3 [&>h1]:mt-4 [&>h1]:mb-3 [&>h1]:text-lg [&>h1]:font-bold [&>h1]:text-gray-900 [&>h1:first-child]:mt-0 [&>h2]:mt-3 [&>h2]:mb-2 [&>h2]:text-base [&>h2]:font-semibold [&>h2]:text-gray-800 [&>li]:text-sm [&>li]:leading-relaxed [&>ol]:mb-3 [&>ol]:ml-4 [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:text-sm [&>ol]:text-gray-700 [&>p]:mb-3 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-gray-700 [&>strong]:font-semibold [&>strong]:text-gray-900 [&>ul]:mb-3 [&>ul]:ml-4 [&>ul]:list-disc [&>ul]:space-y-1 [&>ul]:text-sm [&>ul]:text-gray-700"
              style={{
                backgroundColor: currentTheme.colors.secondary,
                color: currentTheme.colors.text,
              }}
            >
              <Markdown>{streamingMessage}</Markdown>
              <span className="animate-pulse text-gray-500">|</span>
            </div>
          )}
        </div>
      </ChatBox>
    </div>
  );
}
export async function action({ request }: Route.ActionArgs) {
  const formData = await request.formData();
  const message = formData.get("message") as string;
  const language = (formData.get("language") as string) || "english";
  const messagesHistoryRaw = formData.get("messagesHistory");
  const messagesHistory: { type: string; text: string }[] = messagesHistoryRaw
    ? JSON.parse(messagesHistoryRaw as string)
    : [];

  try {
    const chatResponse = await getMistralChatCompletionStreamGenerator(
      message,
      request,
      language,
      messagesHistory,
    );

    return {
      response: chatResponse,
    };
  } catch (error) {
    console.error("Error getting chat completion:", error);
    return { error: "Failed to get response from assistant" };
  }
}
