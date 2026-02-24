import { Outlet, redirect } from "react-router";
import type { Route } from "./+types/appLayout";
import { getUserData } from "~/services/auth.server";
import User from "~/db/models/User";
import Recruiter from "~/db/models/Recruiter";
import Footer from "~/components/Footer";
import Chat from "~/components/Chatbot/Chat";
import type { Candidate } from "~/components/Chatbot/RecruiterChatMessages";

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

export type ChatMessage = {
  type: "user" | "assistant";
  text: string;
  candidates?: Candidate[];
};

export default function AppLayout({ loaderData }: Route.ComponentProps) {
  const { user } = loaderData || {};

  return (
    <>
      {user && (
        <Chat mode={user?.role === "candidate" ? "candidate" : "recruiter"} />
      )}
      <Outlet />
      <Footer userData={user}></Footer>
    </>
  );
}
