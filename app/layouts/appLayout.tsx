import { Link, Outlet, redirect, useFetcher } from "react-router";
import { useEffect, useState } from "react";
import type { Route } from "./+types/appLayout";
import { getUserData } from "~/services/auth.server";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import Footer from "~/components/Footer";
import ChatBox from "~/components/Chatbot/ChatBox";
import { objectIdToString } from "~/lib/objectId";
import Markdown from "react-markdown";
import {
  LoaderCircle,
  User as UserIcon,
  Globe,
  MapPin,
  Briefcase,
  Link2,
  OctagonAlert,
} from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";
import BookmarkToggle from "~/components/BookmarkToggle";

export async function loader({ request }: Route.LoaderArgs) {
  const user = await getUserData(request);
  if (!user) {
    return;
  }

  const currentUser = await User.findById(user._id);
  if (!currentUser) {
    return;
  }

  if (!currentUser.onboarded && currentUser.role !== "admin") {
    return redirect("/onboarding/role");
  }

  // Get bookmarked candidates if user is a recruiter
  let bookmarkedCandidateIds: string[] = [];
  if (currentUser.role === "recruiter") {
    const recruiter = await Recruiter.findOne({ userId: user._id });
    if (recruiter && recruiter.bookmarkedCandidates) {
      bookmarkedCandidateIds = recruiter.bookmarkedCandidates.map((id) =>
        id.toString(),
      );
    }
  }

  return { user, bookmarkedCandidateIds };
}

// Types for the chat messages
type Candidate = {
  _id: string;
  firstName: string;
  lastName: string;
  education: string;
  avatar?: string;
  isBookmarked?: boolean;
  portfolioLink?: string;
  linkedinLink?: string;
  seeking?: string;
  description?: string;
  city?: string;
  fullTime?: { searching: boolean };
  partTime?: { searching: boolean };
  internship?: { searching: boolean; start?: Date; end?: Date };
  score: number;
};

export type ChatMessage = {
  type: "user" | "assistant";
  text: string;
  candidates?: Candidate[];
};

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData || {};
  const bookmarkedCandidateIds = loaderData?.bookmarkedCandidateIds || [];
  const fetcher = useFetcher();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // State for filters
  const [filters, setFilters] = useState({
    seekingJob: [] as string[],
    education: [] as string[],
  });

  useEffect(() => {
    if (!user || user.role !== "recruiter") {
      return;
    }

    if (fetcher.data) {
      // Check if it's an error message
      if (fetcher.data.message.error) {
        // Show error separately - NOT in message history
        setErrorMessage(fetcher.data.message.error);

        // Remove error after 5 seconds
        setTimeout(() => {
          setErrorMessage(null);
        }, 5000);
      } else {
        // Regular assistant message - add to history normally
        const assistantMessage: ChatMessage = {
          type: "assistant",
          text: fetcher.data.message.response,
          candidates: (fetcher.data.similarCandidates || []).map(
            (candidate: Candidate) => ({
              ...candidate,
              isBookmarked: bookmarkedCandidateIds.includes(
                objectIdToString(candidate._id),
              ),
            }),
          ),
        };
        setMessages((prevMessages) => [...prevMessages, assistantMessage]);
      }
    }
  }, [fetcher.data]);

  // Separate effect to update bookmark status in existing messages
  useEffect(() => {
    if (!user || user.role !== "recruiter") {
      return;
    }

    setMessages((prevMessages) =>
      prevMessages.map((message) => ({
        ...message,
        candidates: message.candidates?.map((candidate: Candidate) => ({
          ...candidate,
          isBookmarked: bookmarkedCandidateIds.includes(
            objectIdToString(candidate._id),
          ),
        })),
      })),
    );
  }, [bookmarkedCandidateIds]);

  const getJobPreferences = (candidate: Candidate) => {
    const prefs = [];
    if (candidate.fullTime?.searching) prefs.push("Full-time");
    if (candidate.partTime?.searching) prefs.push("Part-time");
    if (candidate.internship?.searching) prefs.push("Internship");
    return prefs;
  };

  return (
    <>
      <Outlet />
      {user && user.role === "recruiter" && (
        <ChatBox
          action="/recruiter-chat"
          fetcher={fetcher}
          setMessages={setMessages}
          messages={messages}
          user={user}
          filters={filters}
          setFilters={setFilters}
        >
          {messages.map((message, index) =>
            message.type === "user" ? (
              <div
                key={index}
                className="mb-3 flex items-center justify-end gap-2"
              >
                <div className="bg-blue w-fit max-w-10/12 rounded-lg p-3 text-white">
                  <p className="text-sm">{message.text}</p>
                </div>
              </div>
            ) : (
              <div
                key={index}
                className="bg-blue/10 mr-auto mb-3 w-10/12 rounded-lg p-3"
              >
                <p className="text-sm">
                  <Markdown>{message.text}</Markdown>
                </p>

                {message.candidates && message.candidates.length > 0 && (
                  <Accordion type="single" collapsible className="mt-2 w-full">
                    {message.candidates.map((candidate, candidateIndex) => (
                      <AccordionItem
                        key={objectIdToString(candidate._id)}
                        value={`item-${candidateIndex}`}
                        className="border-blue/20 mb-2 rounded border bg-white"
                      >
                        <AccordionTrigger className="flex items-center px-3 py-2 hover:no-underline">
                          <div className="flex w-full items-center justify-between">
                            <Link
                              to={`/candidates/${objectIdToString(candidate._id)}`}
                              className="flex max-w-[60%] items-center gap-2 hover:underline"
                            >
                              {candidate.avatar ? (
                                <img
                                  src={candidate.avatar}
                                  alt={`${candidate.firstName} ${candidate.lastName}`}
                                  className="h-8 w-8 flex-shrink-0 rounded-full object-cover"
                                />
                              ) : (
                                <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-black">
                                  <p className="text-sm text-white">
                                    {candidate.firstName[0]}
                                    {candidate.lastName[0]}
                                  </p>
                                </div>
                              )}
                              <div className="overflow-hidden text-left">
                                <p className="truncate text-sm font-semibold">
                                  {candidate.firstName} {candidate.lastName}
                                </p>
                                <p className="truncate text-xs text-black/50">
                                  {candidate.education}
                                </p>
                              </div>
                            </Link>
                            <div className="flex items-center gap-1">
                              <BookmarkToggle
                                candidateId={objectIdToString(candidate._id)}
                                isBookmarked={candidate.isBookmarked ?? false}
                                candidateName={`${candidate.firstName} ${candidate.lastName}`}
                              />
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-3 pb-3">
                          <div className="mb-2 ml-10 space-y-1">
                            {(candidate.score || 0) > 0 && (
                              <p className="text-sm text-black/70">
                                Match:{" "}
                                <span
                                  className={`font-semibold ${
                                    candidate.score * 100 >= 90
                                      ? "text-green-600"
                                      : candidate.score * 100 >= 80
                                        ? "text-blue"
                                        : ""
                                  }`}
                                >
                                  {(candidate.score * 100).toFixed(0)}%
                                </span>
                              </p>
                            )}
                          </div>
                          <div className="ml-10 space-y-2">
                            {candidate.city && (
                              <div className="flex items-center gap-2 text-sm text-black/70">
                                <div className="bg-blue/10 flex h-5 w-5 items-center justify-center rounded-full">
                                  <MapPin className="text-blue h-3 w-3" />
                                </div>
                                <span>{candidate.city}</span>
                              </div>
                            )}
                            {getJobPreferences(candidate).length > 0 && (
                              <div className="flex items-center gap-2 text-sm text-black/70">
                                <div className="bg-blue/10 flex h-5 w-5 items-center justify-center rounded-full">
                                  <Briefcase className="text-blue h-3 w-3" />
                                </div>
                                <span className="text-sm text-black/70">
                                  {getJobPreferences(candidate).join(" / ")}
                                </span>
                              </div>
                            )}
                            <div className="mb-2 space-y-1">
                              {candidate.internship?.start &&
                                candidate.internship?.end && (
                                  <p className="text-sm text-black/70">
                                    Internship Period:{" "}
                                    {candidate.internship.start instanceof Date
                                      ? candidate.internship.start.toLocaleDateString()
                                      : candidate.internship.start}{" "}
                                    -{" "}
                                    {candidate.internship.end instanceof Date
                                      ? candidate.internship.end.toLocaleDateString()
                                      : candidate.internship.end}
                                  </p>
                                )}
                            </div>
                            {(candidate.seeking || candidate.description) && (
                              <p className="text-sm text-black/70">
                                {(
                                  candidate.seeking ||
                                  candidate.description ||
                                  ""
                                ).substring(0, 150)}
                                {(
                                  candidate.seeking ||
                                  candidate.description ||
                                  ""
                                ).length > 150
                                  ? "..."
                                  : ""}
                              </p>
                            )}
                            <div className="flex gap-4 pt-3">
                              {candidate.linkedinLink && (
                                <a
                                  href={candidate.linkedinLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <div className="bg-blue/10 flex h-6 w-6 items-center justify-center rounded-full">
                                    <Link2 className="text-blue h-3 w-3" />
                                  </div>
                                  <span className="text-blue hover:underline">
                                    LinkedIn
                                  </span>
                                </a>
                              )}
                              {candidate.portfolioLink && (
                                <a
                                  href={candidate.portfolioLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <div className="bg-blue/10 flex h-6 w-6 items-center justify-center rounded-full">
                                    <Globe className="text-blue h-3 w-3" />
                                  </div>
                                  <span className="text-blue hover:underline">
                                    Portfolio
                                  </span>
                                </a>
                              )}
                            </div>
                          </div>
                        </AccordionContent>
                      </AccordionItem>
                    ))}
                  </Accordion>
                )}
              </div>
            ),
          )}
          {errorMessage && (
            <div className="text-red mb-3 w-10/12 rounded-lg bg-red-400 p-3">
              <div className="flex items-center gap-2">
                <OctagonAlert className="h-6 w-6 text-white" />
                <p className="text-sm text-white">{errorMessage}</p>
              </div>
            </div>
          )}
          {fetcher.state === "submitting" && (
            <LoaderCircle className="text-blue h-4 w-4 animate-spin" />
          )}
        </ChatBox>
      )}
      <Footer userData={user}></Footer>
    </>
  );
}
