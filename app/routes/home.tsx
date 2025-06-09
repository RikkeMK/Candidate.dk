import type { Route } from "./+types/home";
import Hero from "~/components/Hero";
import SearchControls from "~/components/SearchControls";
import CandidateCard from "~/components/CandidateCard";
import Candidate from "~/db/models/Candidate";
import Education from "~/db/models/Education";
import Skill from "~/db/models/Skill";
import Program from "~/db/models/Program";
import User from "~/db/models/User";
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
import { isUserRecentlyJoined } from "~/utils/userUtils";
import { useEffect, useId, useRef, useState } from "react";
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

  // Get minimum completeness filter value
  const minCompleteness = url.searchParams.get("minCompleteness");

  // 🎥 NEW: Get video filter value
  const hasVideoFilter = url.searchParams.has("hasVideo");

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

  // 🎥 NEW: Filter for candidates with videos
  if (hasVideoFilter) {
    query.video = { $exists: true, $ne: null };
  }

  // Handle newOnly filter at database level (for non-search queries)
  if (showNewOnly && !q) {
    const recentThreshold = new Date();
    recentThreshold.setDate(recentThreshold.getDate() - 7);

    const recentUsers = await User.find({
      createdAt: { $gte: recentThreshold },
    })
      .select("_id")
      .lean();

    const recentUserIds = recentUsers.map((user) => user._id);
    query.userId = { $in: recentUserIds };
  }

  // --- Search Query Handling ---
  const getMatchingIdsBySearch = async (searchTerm: string | null) => {
    if (!searchTerm) return null;
    try {
      // Handle newOnly filter for search queries
      let searchQuery: any = {};

      if (showNewOnly) {
        const recentThreshold = new Date();
        recentThreshold.setDate(recentThreshold.getDate() - 7);

        const recentUsers = await User.find({
          createdAt: { $gte: recentThreshold },
        })
          .select("_id")
          .lean();

        const recentUserIds = recentUsers.map((user) => user._id);
        searchQuery.userId = { $in: recentUserIds };
      }

      // 🎥 NEW: Add video filter to search query if needed
      if (hasVideoFilter) {
        searchQuery.video = { $exists: true, $ne: null };
      }

      const allCandidates = await Candidate.find(searchQuery)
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

  let sortOptions: any = {};

  if (q) {
    // When searching, sort by latestActive (most recent first)
    sortOptions = { latestActive: -1 };
  } else {
    // Default sorting when not searching (you can customize this)
    sortOptions = { createdAt: -1 }; // or whatever your default sort is
  }

  // Fetch candidates for the list
  const candidates = await Candidate.find(query)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{
      userId: UserType;
    }>("userId", "firstName lastName avatar createdAt")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .sort(sortOptions)
    .lean();

  let filteredCandidates = [...candidates];

  // Filter for new users if the newOnly parameter is set
  if (showNewOnly) {
    filteredCandidates = filteredCandidates.filter((candidate) => {
      return isUserRecentlyJoined(candidate.userId?.createdAt);
    });
  }

  // Filter by profile completeness if specified
  if (minCompleteness && parseInt(minCompleteness) > 0) {
    const minPercentage = parseInt(minCompleteness);

    filteredCandidates = filteredCandidates.filter((candidate) => {
      // Calculate completeness using the same logic as in useProfileCompleteness
      const sections = [
        {
          isComplete: Boolean(
            candidate.userId?.firstName && candidate.userId?.lastName,
          ),
        },
        {
          isComplete: Boolean(candidate.userId?.avatar),
        },
        {
          isComplete: Boolean(candidate.description && candidate.seeking),
        },
        {
          isComplete: Boolean(candidate.skills && candidate.skills.length > 0),
        },
        {
          isComplete: Boolean(
            candidate.programs && candidate.programs.length > 0,
          ),
        },
        {
          isComplete: Boolean(
            candidate.timeline && candidate.timeline.length > 0,
          ),
        },
        {
          isComplete: Boolean(
            (candidate.internship?.start && candidate.internship?.end) ||
              candidate.fullTime?.searching ||
              candidate.partTime?.searching,
          ),
        },
        {
          isComplete: Boolean(
            candidate.projects && candidate.projects.length > 0,
          ),
        },
        {
          isComplete: Boolean(
            candidate.prompts && candidate.prompts.length > 0,
          ),
        },
        {
          isComplete: Boolean(
            candidate.attachments && candidate.attachments.length > 0,
          ),
        },
      ];

      const completed = sections.filter((section) => section.isComplete);
      const percentage = Math.round((completed.length / sections.length) * 100);

      return percentage >= minPercentage;
    });
  }

  // Apply anonymous shuffling if needed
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

  const [completedTooltipVisible, setCompletedTooltipVisible] = useState(false);
  const completedBadgeRef = useRef<HTMLDivElement>(null);
  const completedTooltipId = useId();

  const [videoTooltipVisible, setVideoTooltipVisible] = useState(false);
  const videoBadgeRef = useRef<HTMLDivElement>(null);
  const videoTooltipId = useId();

  // Show welcome dialog on sign in
  useEffect(() => {
    const welcomeShown = sessionStorage.getItem("welcomeDialogShown");
    if (
      signedIn &&
      currentUser?.role === "candidate" &&
      !welcomeShown &&
      completionPercentage < 100
    ) {
      setWelcomeDialogOpen(true);
      sessionStorage.setItem("welcomeDialogShown", "true");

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
    const videoShown = sessionStorage.getItem("videoDialogShown");
    if (
      currentUser?.role === "candidate" &&
      !hasPersonalVideo &&
      !videoShown &&
      !searchParams.has("signedIn")
    ) {
      setVideoDialogOpen(true);
      sessionStorage.setItem("videoDialogShown", "true");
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
      }).catch((err) => console.error("SearchLog call failed:", err));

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
                {/* Centered Completed Profile Badge with tooltip */}
                <div className="my-2 flex justify-center">
                  <span className="relative inline-flex align-middle">
                    <div
                      ref={completedBadgeRef}
                      role="img"
                      aria-label="Completed profile badge"
                      aria-describedby={completedTooltipId}
                      tabIndex={0}
                      onMouseEnter={() => setCompletedTooltipVisible(true)}
                      onMouseLeave={() => setCompletedTooltipVisible(false)}
                      onBlur={() => setCompletedTooltipVisible(false)}
                      onClick={() => setCompletedTooltipVisible(true)}
                      onKeyDown={(e) => {
                        if (e.key === " " || e.key === "Enter") {
                          e.preventDefault();
                          setCompletedTooltipVisible(true);
                        } else if (e.key === "Escape") {
                          setCompletedTooltipVisible(false);
                        }
                      }}
                    >
                      <img
                        src="/badges/completed-profile-badge.svg"
                        alt="Completed profile badge"
                        className="mt-2 mb-2 h-11 w-11"
                      />
                    </div>
                    {completedTooltipVisible && (
                      <div
                        id={completedTooltipId}
                        role="tooltip"
                        className="absolute top-full left-1/2 z-50 mt-2 w-48 -translate-x-1/2 rounded bg-white p-2 text-xs shadow-lg"
                      >
                        <div className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white"></div>
                        <p className="mt-1 text-gray-600">
                          Complete your profile to earn this badge!
                        </p>
                      </div>
                    )}
                  </span>
                </div>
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
                Stand out to recruiters by uploading a short video
                <br />
                and receive the video badge.
                <br />
                {/* Centered Video Badge with tooltip */}
                <div className="my-2 flex justify-center">
                  <span className="relative inline-flex align-middle">
                    <div
                      ref={videoBadgeRef}
                      role="img"
                      aria-label="Video badge"
                      aria-describedby={videoTooltipId}
                      tabIndex={0}
                      onMouseEnter={() => setVideoTooltipVisible(true)}
                      onMouseLeave={() => setVideoTooltipVisible(false)}
                      onBlur={() => setVideoTooltipVisible(false)}
                      onClick={() => setVideoTooltipVisible(true)}
                      onKeyDown={(e) => {
                        if (e.key === " " || e.key === "Enter") {
                          e.preventDefault();
                          setVideoTooltipVisible(true);
                        } else if (e.key === "Escape") {
                          setVideoTooltipVisible(false);
                        }
                      }}
                    >
                      <img
                        src="/badges/video-badge.svg"
                        alt="Video badge"
                        className="mt-2 mb-2 h-11 w-11"
                      />
                    </div>
                    {videoTooltipVisible && (
                      <div
                        id={videoTooltipId}
                        role="tooltip"
                        className="absolute top-full left-1/2 z-50 mt-2 w-48 -translate-x-1/2 rounded bg-white p-2 text-xs shadow-lg"
                      >
                        <div className="absolute -top-2 left-1/2 h-3 w-3 -translate-x-1/2 rotate-45 bg-white"></div>
                        <p className="mt-1 text-gray-600">
                          Upload a personal video to earn this badge!
                        </p>
                      </div>
                    )}
                  </span>
                </div>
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
            role={currentUser?.role}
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
