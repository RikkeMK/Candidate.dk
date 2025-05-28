import { Link, Outlet, redirect, useFetcher } from "react-router";
import { useEffect, useState } from "react";
import type { Route } from "./+types/appLayout";
import { getUserData } from "~/services/auth.server";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import Footer from "~/components/Footer";
import ChatBox from "~/components/Chatbot/ChatBox";
import { objectIdToString } from "~/lib/objectId";
import { LoaderCircle } from "lucide-react";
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

// Define Types
type Candidate = {
  _id: string;
  firstName: string;
  lastName: string;
  education: string;
  avatar?: string;
  isBookmarked?: boolean;
};

export type ChatMessage = {
  type: "user" | "assistant";
  text: string;
  candidates?: Candidate[];
};

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  const user = loaderData?.user;
  const bookmarkedCandidateIds = loaderData?.bookmarkedCandidateIds || [];
  const fetcher = useFetcher();
  const [messages, setMessages] = useState<ChatMessage[]>([]);

  // Update the messages state when the fetcher data changes. Updates the chat
  useEffect(() => {
    if (fetcher.data) {
      const assistantMessage: ChatMessage = {
        type: "assistant",
        text: fetcher.data.message.response,
        candidates: (fetcher.data.similarCandidates || []).map((candidate) => ({
          ...candidate,
          isBookmarked: bookmarkedCandidateIds.includes(
            objectIdToString(candidate._id),
          ),
        })),
      };

      setMessages((prevMessages) => [...prevMessages, assistantMessage]);
    }
  }, [fetcher.data]); // Note: bookmarkedCandidateIds is intentionally excluded from the dependency array because its state is updated in a separate effect (lines 82–95). Including it here would cause unnecessary re-renders.

  // Separate effect to update bookmark status in existing messages
  useEffect(() => {
    setMessages((prevMessages) =>
      prevMessages.map((message) => ({
        ...message,
        candidates: message.candidates?.map((candidate) => ({
          ...candidate,
          isBookmarked: bookmarkedCandidateIds.includes(
            objectIdToString(candidate._id),
          ),
        })),
      })),
    );
  }, [bookmarkedCandidateIds]);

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
                  <div className="mt-2 pt-2">
                    {message.candidates.map((candidate) => (
                      <div
                        className="border-blue/20 relative mb-2 flex items-center gap-2 rounded border bg-white p-2 text-xs"
                        key={objectIdToString(candidate._id)}
                      >
                        <BookmarkToggle
                          candidateId={objectIdToString(candidate._id)}
                          isBookmarked={candidate.isBookmarked ?? false}
                          candidateName={`${candidate.firstName} ${candidate.lastName}`}
                          className="absolute top-2 right-2 z-10"
                        />
                        <Link
                          to={`/candidates/${objectIdToString(candidate._id)}`}
                          className="flex flex-1 items-center gap-2"
                          aria-hidden="true"
                        >
                          {candidate.avatar ? (
                            <img
                              src={candidate.avatar}
                              alt={`${candidate.firstName} ${candidate.lastName}`}
                              className="h-8 w-8 rounded-full object-cover"
                            />
                          ) : (
                            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-black">
                              <p className="text-sm text-white">
                                {candidate.firstName[0]}
                                {candidate.lastName[0]}
                              </p>
                            </div>
                          )}
                          <div>
                            <p className="text-sm font-semibold">
                              {candidate.firstName} {candidate.lastName}
                            </p>
                            <p className="text-black/50">
                              {candidate.education}
                            </p>
                          </div>
                        </Link>
                      </div>
                    ))}
                  </div>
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
