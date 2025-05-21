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
import { Link, useNavigation, useSearchParams } from "react-router";
import { objectIdToString } from "~/lib/objectId";
import { getUserData } from "~/services/auth.server";
import Recruiter from "~/db/models/Recruiter";
import { useEffect, useRef } from "react";
import { toast } from "sonner";
import { isUserRecentlyJoined } from "~/db/models/User";
import { useProfileCompleteness } from "~/utils/useProfileCompleteness";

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

  const navigation = useNavigation();
  const [searchParams] = useSearchParams();
  const isAnonymous = searchParams.has("anonymous");

  const isLoading = navigation.state === "loading";

  const currentCandidate = myCandidate ?? null;

  const { completionPercentage = 0, hasPersonalVideo } =
    useProfileCompleteness(currentCandidate);

  const toastShownRef = useRef(false);
  const videoToastShownRef = useRef(false);

  // Welcome toast on sign in
  useEffect(() => {
    if (
      signedIn &&
      currentUser?.role === "candidate" &&
      !toastShownRef.current
    ) {
      toast.info(`Welcome back, ${currentUser.firstName}!`, {
        description: (
          <>
            <br /> Your profile is <b>{completionPercentage}%</b> completed.{" "}
            <br />
            Get your completed badge now and stand out!
            <br /> <br />
            Need help? Mascot is here to assist you.
            <br />
          </>
        ),
        duration: 100000,
        style: {
          backgroundColor: "#ffffff",
          color: "#000000",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          border: "1px solid #242887",
        },
        icon: "🎉",
        action: (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "8px",
              marginTop: "16px",
            }}
          >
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
                window.location.href = "http://localhost:5173/my-profile";
              }}
            >
              Continue with Mascot
            </button>
          </div>
        ),
      });

      toastShownRef.current = true;

      const params = new URLSearchParams(searchParams);
      params.delete("signedIn");
      window.history.replaceState(
        {},
        "",
        `${window.location.pathname}?${params}`,
      );
    }
  }, [signedIn, currentUser, searchParams, completionPercentage]);

  // Toast for missing personal video
  useEffect(() => {
    if (
      currentUser?.role === "candidate" &&
      !hasPersonalVideo &&
      !videoToastShownRef.current &&
      !searchParams.has("signedIn")
    ) {
      toast.info("Add a personal video to your profile!", {
        description: (
          <>
            <br />
            Stand out to recruiters by uploading a short introduction video and
            receive the video badge.
            <br />
          </>
        ),
        duration: 15000,
        style: {
          backgroundColor: "#ffffff",
          color: "#000000",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          border: "1px solid #242887",
        },
        icon: "🎥",
        action: (
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "8px",
              marginTop: "16px",
            }}
          >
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
                window.location.href =
                  "http://localhost:5173/my-profile/edit-video";
              }}
            >
              Add Video
            </button>
          </div>
        ),
      });
      videoToastShownRef.current = true;
    }
  }, [currentUser, hasPersonalVideo, searchParams]);

  return (
    <main>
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
