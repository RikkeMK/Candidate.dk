import { useFetcher, Link, Outlet, redirect } from "react-router";
import { useState, useEffect, useRef } from "react";
import { LoaderCircle } from "lucide-react";
import ChatBox from "~/components/Chatbot/ChatBox";
import Candidate from "~/db/models/Candidate";
import CandidateProfile from "~/components/candidate-profile/CandidateProfile";
import { requireCandidate } from "~/services/auth.server";
import { getMistralChatCompletion } from "~/services/mistral/mistral-handler";
import { objectIdToString } from "~/lib/objectId";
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
  const [streamingMessage, setStreamingMessage] = useState<string>("");
  const [isStreaming, setIsStreaming] = useState<boolean>(false);
  const eventSourceRef = useRef<EventSource | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null); // Ref for scrolling

  const scrollToBottom = () => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTo({
        top: chatContainerRef.current.scrollHeight,
        behavior: "smooth",
      });
    }
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, streamingMessage]);

  const handleStreamingSubmit = async (message: string) => {
    setMessages((prevMessages) => [
      ...prevMessages,
      { type: "user", text: message, candidates: [] },
    ]);
    setIsStreaming(true);
    setStreamingMessage("");
    if (eventSourceRef.current) {
      eventSourceRef.current.close();
    }
    try {
      const eventSource = new EventSource(
        `/candidate/my-profile.stream?message=${encodeURIComponent(message)}`,
      );
      eventSourceRef.current = eventSource;
      let accumulatedStream = "";
      eventSource.onmessage = (event) => {
        const parsedData = JSON.parse(event.data);
        if (parsedData.error) {
          console.error("SSE Error:", parsedData.error);
          accumulatedStream += `\n\nError: ${parsedData.error}`;
          setStreamingMessage(accumulatedStream);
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
          setIsStreaming(false);
          eventSource.close();
          return;
        }
        if (parsedData.content) {
          accumulatedStream += parsedData.content;
          setStreamingMessage(accumulatedStream);
        }
      };
      eventSource.onerror = (error) => {
        console.error("EventSource failed:", error);
        accumulatedStream += "\n\nError: Connection failed.";
        setStreamingMessage(accumulatedStream);
        setIsStreaming(false);
        if (eventSourceRef.current) {
          eventSourceRef.current.close();
        }
      };
    } catch (error) {
      console.error("Failed to create EventSource:", error);
      setStreamingMessage("Error: Could not connect to streaming service.");
      setIsStreaming(false);
    }
  };

  useEffect(() => {
    if (fetcher.data?.response && !isStreaming) {
      const assistantMessage: ChatMessage = {
        type: "assistant",
        text: fetcher.data.response,
        candidates: [],
      };
      setMessages((prevMessages) => [...prevMessages, assistantMessage]);
    }
  }, [fetcher.data, isStreaming]);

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
        similarCandidates={similarCandidates}
        viewMode="owner"
      />
      <Outlet />
      <ChatBox
        isCandidateMode={true}
        title="Candidate Coach"
        placeholder="Type your message..."
        fetcher={fetcher}
        setMessages={setMessages}
        onSubmit={handleStreamingSubmit}
      >
        <div
          ref={chatContainerRef}
          className="no-scrollbar my-2 flex-1 space-y-2 overflow-y-auto lg:my-4"
        >
          {messages.map((message: ChatMessage, index: number) =>
            message.type === "user" ? (
              <div
                key={`msg-user-${index}`}
                className="bg-blue mb-3 ml-auto w-fit max-w-10/12 rounded-lg p-3 text-white"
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
          {isStreaming && streamingMessage && (
            <div
              key="streaming-msg"
              className="bg-gray mr-auto mb-3 w-10/12 rounded-lg p-3 [&>h1]:mt-4 [&>h1]:mb-3 [&>h1]:text-lg [&>h1]:font-bold [&>h1]:text-gray-900 [&>h1:first-child]:mt-0 [&>h2]:mt-3 [&>h2]:mb-2 [&>h2]:text-base [&>h2]:font-semibold [&>h2]:text-gray-800 [&>li]:text-sm [&>li]:leading-relaxed [&>ol]:mb-3 [&>ol]:ml-4 [&>ol]:list-decimal [&>ol]:space-y-2 [&>ol]:text-sm [&>ol]:text-gray-700 [&>p]:mb-3 [&>p]:text-sm [&>p]:leading-relaxed [&>p]:text-gray-700 [&>strong]:font-semibold [&>strong]:text-gray-900 [&>ul]:mb-3 [&>ul]:ml-4 [&>ul]:list-disc [&>ul]:space-y-1 [&>ul]:text-sm [&>ul]:text-gray-700"
            >
              <Markdown>{streamingMessage}</Markdown>
              <span className="animate-pulse text-gray-500">|</span>
            </div>
          )}
        </div>
        {fetcher.state === "submitting" && !isStreaming && (
          <div className="flex items-center justify-center p-2">
            <LoaderCircle className="text-blue h-4 w-4 animate-spin" />
          </div>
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
    const chatResponse = await getMistralChatCompletion(message, request);

    // Extract the assistant's message from the Mistral response
    const assistantMessage =
      chatResponse?.choices?.[0]?.message?.content ||
      "Sorry, I couldn't process your request!";

    return {
      response: assistantMessage,
    };
  } catch (error) {
    console.error("Error getting chat completion:", error);
    return { error: "Failed to get response from assistant" };
  }
}
