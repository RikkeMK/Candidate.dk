import { Link, Outlet, redirect, useFetcher } from "react-router";
import { useEffect, useState } from "react";
import type { Route } from "./+types/appLayout";
import { getUserData } from "~/services/auth.server";
import User from "~/db/models/User";
import Footer from "~/components/Footer";
import ChatBox from "~/components/Chatbot/ChatBox";
import { objectIdToString } from "~/lib/objectId";
import { LoaderCircle, User as UserIcon, Globe, MapPin, Briefcase, Link2 } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "~/components/ui/accordion";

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

  return { user };
}

// Types for the chat messages
type Candidate = {
  _id: string;
  firstName: string;
  lastName: string;
  education: string;
  avatar?: string;
  portfolioLink?: string;
  linkedinLink?: string;
  seeking?: string;
  description?: string;
  city?: string;
  fullTime?: { searching: boolean };
  partTime?: { searching: boolean };
  internship?: { searching: boolean };
};

export type ChatMessage = {
  type: "user" | "assistant";
  text: string;
  candidates?: Candidate[];
};

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  const user = loaderData?.user;
  const fetcher = useFetcher();
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Update the messages state when the fetcher data changes. Updates the chat
  useEffect(() => {
    if (fetcher.data) {
      const assistantMessage: ChatMessage = {
        type: "assistant",
        text: fetcher.data.message.response,
        candidates: fetcher.data.similarCandidates || [],
      };

      setMessages((prevMessages) => [...prevMessages, assistantMessage]);
    }
  }, [fetcher.data]);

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
        >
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
                className="bg-blue/10 mr-auto mb-3 w-10/12 rounded-lg p-3"
              >
                <p className="text-sm">{message.text}</p>

                {message.candidates && message.candidates.length > 0 && (
                  <Accordion
                    type="single"
                    collapsible
                    className="mt-2 w-full"
                  >
                    {message.candidates.map((candidate, candidateIndex) => (
                      <AccordionItem
                        key={objectIdToString(candidate._id)}
                        value={`item-${candidateIndex}`}
                        className="border-blue/20 mb-2 rounded border bg-white"
                      >
                        <AccordionTrigger className="px-3 py-2 hover:no-underline">
                          <div className="flex w-full items-center justify-between">
                            <div className="flex items-center gap-2 max-w-[60%]">
                              {candidate.avatar ? (
                                <img
                                  src={candidate.avatar}
                                  alt={`${candidate.firstName} ${candidate.lastName}`}
                                  className="h-8 w-8 rounded-full object-cover flex-shrink-0"
                                />
                              ) : (
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black flex-shrink-0">
                                  <p className="text-sm text-white">
                                    {candidate.firstName[0]}
                                    {candidate.lastName[0]}
                                  </p>
                                </div>
                              )}
                              <div className="text-left overflow-hidden">
                                <p className="text-sm font-semibold truncate">
                                  {candidate.firstName} {candidate.lastName}
                                </p>
                                <p className="text-xs text-black/50 truncate">
                                  {candidate.education}
                                </p>
                              </div>
                            </div>
                          </div>
                        </AccordionTrigger>
                        <AccordionContent className="px-3 pb-3">
                          <div className="ml-10 space-y-2">
                            {candidate.city && (
                              <div className="flex items-center gap-2 text-sm text-black/70">
                                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue/10">
                                  <MapPin className="h-3 w-3 text-blue" />
                                </div>
                                <span>{candidate.city}</span>
                              </div>
                            )}
                            {getJobPreferences(candidate).length > 0 && (
                              <div className="flex items-center gap-2 text-sm text-black/70">
                                <div className="flex h-5 w-5 items-center justify-center rounded-full bg-blue/10">
                                  <Briefcase className="h-3 w-3 text-blue" />
                                </div>
                                <span className="text-sm text-black/70">
                                 {getJobPreferences(candidate).join(" / ")}
                                </span>
                              </div>
                            )}
                            {(candidate.seeking || candidate.description) && (
                              <p className="text-sm text-black/70">
                                {candidate.seeking || candidate.description}
                              </p>
                            )}
                            <div className="flex gap-4 pt-3">
                              <Link
                                to={`/candidates/${objectIdToString(
                                  candidate._id
                                )}`}
                                className="flex items-center gap-2 text-sm"
                              >
                                <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue/10">
                                  <UserIcon className="h-3 w-3 text-blue" />
                                </div>
                                <span className="text-blue hover:underline">Profile</span>
                              </Link>
                              {candidate.linkedinLink && (
                                <a
                                  href={candidate.linkedinLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue/10">
                                    <Link2 className="h-3 w-3 text-blue" />
                                  </div>
                                  <span className="text-blue hover:underline">LinkedIn</span>
                                </a>
                              )}
                              {candidate.portfolioLink && (
                                <a
                                  href={candidate.portfolioLink}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="flex items-center gap-2 text-sm"
                                >
                                  <div className="flex h-6 w-6 items-center justify-center rounded-full bg-blue/10">
                                    <Globe className="h-3 w-3 text-blue" />
                                  </div>
                                  <span className="text-blue hover:underline">Portfolio</span>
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
          {fetcher.state === "submitting" && (
            <LoaderCircle className="text-blue h-4 w-4 animate-spin" />
          )}
        </ChatBox>
      )}
      <Footer userData={user}></Footer>
    </>
  );
}