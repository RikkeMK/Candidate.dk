import type { Route } from "./+types/home";
import Hero from "~/components/Hero";
import SearchControls from "~/components/SearchControls";
import CandidateCard from "~/components/CandidateCard";
import Candidate from "~/db/models/Candidate";
import Education from "~/db/models/Education";
import Skill from "~/db/models/Skill";
import Program from "~/db/models/Program";
import type { EducationType } from "~/db/models/Education";
import type { UserType } from "~/db/models/User";
import type { SkillType } from "~/db/models/Skill";
import type { ProgramType } from "~/db/models/Program";
import FilterSidebar from "~/components/FilterSidebar";
import {
  Link,
  useNavigate,
  useNavigation,
  useSearchParams,
  useFetcher,
} from "react-router";
import { objectIdToString } from "~/lib/objectId";
import { getUserData } from "~/services/auth.server";
import Recruiter from "~/db/models/Recruiter";

import { useEffect, useRef, useState } from "react";
import { isUserRecentlyJoined } from "~/utils/userUtils";
import { useProfileCompleteness } from "~/utils/useProfileCompleteness";
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "~/components/ui/dialog";
import SearchLog from "~/db/models/SearchLog";

export function meta({}: Route.MetaArgs) {
  return [
    { title: "Candidate - Find Your Next Intern" },
    {
      name: "description",
      content:
        "Connect with ambitious and creative interns in web development, multimedia design, and digital concept development.",
    },
  ];
}

export async function loader({ params, request }: Route.LoaderArgs) {
  // Parse URL search parameters
  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  const skillsParams = url.searchParams.getAll("skill");
  const programsParams = url.searchParams.getAll("program");
  const educationsParams = url.searchParams.getAll("education");
  const showBookmarked = url.searchParams.has("bookmarked");
  const showNewOnly = url.searchParams.has("newOnly");
  const employmentType = url.searchParams.get("employmentType");
  const signedIn = url.searchParams.get("signedIn") === "true";
  const isAnonymous = url.searchParams.has("anonymous");

  // Get current user to check bookmarked status
  const currentUser = await getUserData(request);
  let bookmarkedCandidates: string[] = [];

  if (currentUser) {
    const recruiter = await Recruiter.findOne({ _id: currentUser.recruiterId });
    if (recruiter && recruiter.bookmarkedCandidates) {
      bookmarkedCandidates = recruiter.bookmarkedCandidates.map((id) =>
        id.toString(),
      );
    }
  }

  // Build query for MongoDB
  let query: any = {
    visible: true,
    blocked: false,
  };

  if (employmentType) {
    if (employmentType === "interns") {
      query["internship.searching"] = true;
    } else if (employmentType === "part-time") {
      query["partTime.searching"] = true;
    } else if (employmentType === "full-time") {
      query["fullTime.searching"] = true;
    }
  }

  if (showBookmarked && bookmarkedCandidates.length > 0) {
    query._id = { $in: bookmarkedCandidates };
  }

  if (skillsParams.length > 0) {
    query.skills = { $in: skillsParams };
  }

  if (programsParams.length > 0) {
    query.programs = { $in: programsParams };
  }

  if (educationsParams.length > 0) {
    query.educationId = { $in: educationsParams };
  }

  // --- Search Query Handling ---
  const getMatchingIdsBySearch = async (searchTerm: string | null) => {
    if (!searchTerm) return null;
    try {
      const allCandidates = await Candidate.find({})
        .populate<{ userId: UserType }>("userId")
        .lean();

      const lowerCaseSearchTerm = searchTerm.toLowerCase();
      const matches = allCandidates.filter((candidate) => {
        const firstName = candidate.userId?.firstName?.toLowerCase() || "";
        const description = candidate.description?.toLowerCase() || "";
        return (
          firstName.includes(lowerCaseSearchTerm) ||
          description.includes(lowerCaseSearchTerm)
        );
      });
      return matches.map((candidate) => candidate._id);
    } catch (err) {
      console.error("Error during search pre-filtering:", err);
      return [];
    }
  };

  if (q) {
    const matchingIds = await getMatchingIdsBySearch(q);
    if (!matchingIds || matchingIds.length === 0) {
      query._id = { $in: [] };
    } else {
      query._id = { $in: matchingIds };
    }
  }
  // --- End Search Query Handling ---

  // Fetch candidates for the list
  const candidates = await Candidate.find(query)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{
      userId: UserType;
    }>("userId", "firstName lastName avatar createdAt")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .lean();

  let filteredCandidates = [...candidates];

  if (isAnonymous && filteredCandidates.length > 1) {
    for (let i = filteredCandidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [filteredCandidates[i], filteredCandidates[j]] = [
        filteredCandidates[j],
        filteredCandidates[i],
      ];
    }
  }

  let myCandidate = null;
  if (currentUser?.role === "candidate") {
    myCandidate = await Candidate.findOne({
      userId: currentUser._id,
    })
      .populate<{ educationId: EducationType }>("educationId")
      .populate<{ userId: UserType }>(
        "userId",
        "firstName lastName avatar createdAt",
      )
      .populate<{ skills: SkillType[] }>("skills")
      .populate<{ programs: ProgramType[] }>("programs")
      .lean();
  }

  const [educationsData, skillsData, programsData] = await Promise.all([
    Education.find().lean(),
    Skill.find().lean(),
    Program.find().lean(),
  ]);

  return {
    candidates: filteredCandidates.map((candidate) => ({
      ...candidate,
      isBookmarked: bookmarkedCandidates.includes(candidate._id.toString()),
    })),
    educations: educationsData,
    skills: skillsData,
    programs: programsData,
    currentUser,
    myCandidate,
    signedIn,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const {
    candidates,
    educations,
    skills,
    programs,
    currentUser,
    myCandidate,
    signedIn,
  } = loaderData;

  const navigate = useNavigate();
  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const isAnonymous = searchParams.has("anonymous");

  const isLoading = navigation.state === "loading";

  const currentCandidate = myCandidate ?? null;

  const { completionPercentage = 0, hasPersonalVideo } =
    useProfileCompleteness(currentCandidate);

  // Dialog state
  const [welcomeDialogOpen, setWelcomeDialogOpen] = useState(false);
  const [videoDialogOpen, setVideoDialogOpen] = useState(false);

  const dialogShownRef = useRef(false);
  const videoDialogShownRef = useRef(false);

  // Show welcome dialog on sign in
  useEffect(() => {
    if (
      signedIn &&
      currentUser?.role === "candidate" &&
      !dialogShownRef.current
    ) {
      setWelcomeDialogOpen(true);
      dialogShownRef.current = true;

      const params = new URLSearchParams(searchParams);
      params.delete("signedIn");
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params}`,
      );
    }
  }, [signedIn, currentUser, searchParams, completionPercentage]);

  // Show video dialog if missing personal video
  useEffect(() => {
    if (
      currentUser?.role === "candidate" &&
      !hasPersonalVideo &&
      !videoDialogShownRef.current &&
      !searchParams.has("signedIn")
    ) {
      setVideoDialogOpen(true);
      videoDialogShownRef.current = true;
    }
  }, [currentUser, hasPersonalVideo, searchParams]);

  // logging recruiter searches and filters //
  const LOG_DEBOUNCE = 10000; // 10 sec
  const lastPayload = useRef(""); // to remember last payload

  useEffect(() => {
    if (currentUser?.role !== "recruiter") return;

    const params = new URLSearchParams(searchParams);

    ["bookmarked", "newOnly", "anonymous"].forEach((flag) => {
      if (params.has(flag)) params.set(flag, "true");
    });

    // Drops "q" if it's too short
    const q = params.get("q")?.trim();
    if (q && q.length < 2) params.delete("q");

    const payload = params.toString(); // "skills=ID1&skills=ID2&..."

    // No payload or same as last? Don't log
    if (!payload || payload === lastPayload.current) return;

    const id = setTimeout(() => {
      // Is the payload still the same?
      if (payload !== params.toString()) return;

      console.log("⇢ log-search-terms", payload); // ← DEBUG

      fetch("/log-search-terms", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: params,
        keepalive: true,
      }).catch((err) =>
        console.error("SearchLog call failed (men ingen UI-fejl):", err),
      );

      lastPayload.current = payload;
    }, LOG_DEBOUNCE);

    return () => clearTimeout(id);
  }, [searchParams, currentUser]);

  return (
    <main>
      {/* Welcome Dialog */}
      <Dialog open={welcomeDialogOpen} onOpenChange={setWelcomeDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              🎉 Welcome back, {currentUser?.firstName}!
            </DialogTitle>
            <DialogDescription>
              <div style={{ marginTop: 8 }}>
                Your profile is <b>{completionPercentage}%</b> completed.
                <br />
                Get your completed badge now and stand out!
                <br />
                <br />
                Need help? Mascot is here to assist you.
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              style={{
                backgroundColor: "#242887",
                color: "white",
                border: "none",
                padding: "8px 12px",
                borderRadius: "30px",
                cursor: "pointer",
              }}
              onClick={() => {
                navigate("/my-profile");
              }}
            >
              Continue with Mascot
            </button>
            <DialogClose asChild>
              <button
                style={{
                  background: "none",
                  border: "none",
                  color: "#242887",
                  cursor: "pointer",
                  marginLeft: 8,
                }}
              >
                Close
              </button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Video Dialog */}
      <Dialog open={videoDialogOpen} onOpenChange={setVideoDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>🎥 Add a personal video to your profile!</DialogTitle>
            <DialogDescription>
              <div style={{ marginTop: 8 }}>
                Stand out to recruiters by uploading a short introduction video
                and receive the video badge.
              </div>
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <button
              style={{
                backgroundColor: "#242887",
                color: "white",
                border: "none",
                padding: "8px 12px",
                borderRadius: "30px",
                cursor: "pointer",
              }}
              onClick={() => {
                navigate("/my-profile/edit-video");
              }}
            >
              Add Video
            </button>
            <DialogClose asChild>
              <button
                style={{
                  background: "none",
                  border: "none",
                  color: "#242887",
                  cursor: "pointer",
                  marginLeft: 8,
                }}
              >
                Close
              </button>
            </DialogClose>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {!currentUser && <Hero />}
      <div
        className={`${
          currentUser ? "mt-28" : "mt-10"
        } flex flex-col gap-6 px-4 md:flex-row md:px-10`}
      >
        <div className="md:sticky md:top-10 md:h-screen md:w-1/3 md:overflow-y-auto">
          <FilterSidebar
            educations={educations as unknown as EducationType[]}
            skills={skills as unknown as SkillType[]}
            programs={programs as unknown as ProgramType[]}
            currentFilters={searchParams}
          />
        </div>
        <div className="w-full">
          <SearchControls
            currentFilters={searchParams}
            role={currentUser?.role}
          />
          <div
            className={`mt-6 pb-6 transition-opacity duration-200 ${
              isLoading ? "opacity-50" : "opacity-100"
            }`}
          >
            {candidates.length === 0 ? (
              <div className="rounded-lg bg-gray-50 p-8 text-center text-gray-600">
                <h3 className="mb-2 text-lg font-medium">
                  No candidates available
                </h3>
                <p>There are currently no candidates matching your filters.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-10">
                {candidates.map((candidateItem: any) => (
                  <CandidateCard
                    candidate={candidateItem}
                    key={objectIdToString(candidateItem._id)}
                    isAnonymous={isAnonymous}
                    role={currentUser?.role}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}
