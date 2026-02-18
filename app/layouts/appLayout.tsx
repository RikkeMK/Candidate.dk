import { useEffect, useState } from "react";
import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/appLayout";
import { getUserData } from "~/services/auth.server";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import Footer from "~/components/Footer";
import ChatBox from "~/components/Chatbot/ChatBox";
import { type RecruiterChatMessage } from "~/components/Chatbot/RecruiterChatMessages";
import RecruiterChatMessages from "~/components/Chatbot/RecruiterChatMessages";
import { useFetcher } from "react-router";
import ChatSection from "~/components/Chatbot/ChatSection";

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

export type ChatMessage = RecruiterChatMessage;

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData || {};
  const bookmarkedCandidateIds = loaderData?.bookmarkedCandidateIds || [];
  const fetcher = useFetcher();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [filters, setFilters] = useState({
    seekingJob: [] as string[],
    education: [] as string[],
  });

  return (
    <>
      <ChatSection
        mode={user?.role === "candidate" ? "candidate" : "recruiter"}
      />
      <Outlet />
      {user && user.role === "recruiter" && (
        <ChatBox
          mode="recruiter"
          fetcher={fetcher}
          setMessages={setMessages}
          messages={messages}
          user={user}
          filters={filters}
          setFilters={setFilters}
          bookmarkedCandidateIds={bookmarkedCandidateIds}
          setErrorMessage={setErrorMessage}
        >
          <RecruiterChatMessages
            messages={messages}
            bookmarkedCandidateIds={bookmarkedCandidateIds}
            errorMessage={errorMessage}
            isSubmitting={fetcher.state === "submitting"}
          />
        </ChatBox>
      )}
      <Footer userData={user}></Footer>
    </>
  );
}
