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

/*===============================================
=          Home page Loader (Full Filtering)   =
===============================================*/

export async function loader({ params, request }: Route.LoaderArgs) {
  // Parse URL search parameters
  const url = new URL(request.url);
  const q = url.searchParams.get("q");
  const skillsParams = url.searchParams.getAll("skill");
  const programsParams = url.searchParams.getAll("program");
  const educationsParams = url.searchParams.getAll("education");
  const showBookmarked = url.searchParams.has("bookmarked");
  const employmentType = url.searchParams.get("employmentType");

  // Add back employmentType if needed later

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

  // Filter by employment type if provided
  if (employmentType) {
    // Map the employment type to the correct fields in your candidate schema
    if (employmentType === "interns") {
      query["internship.searching"] = true;
    } else if (employmentType === "part-time") {
      query["partTime.searching"] = true;
    } else if (employmentType === "full-time") {
      query["fullTime.searching"] = true;
    }
  }

  // Filter by bookmarked candidates
  if (showBookmarked && bookmarkedCandidates.length > 0) {
    query._id = { $in: bookmarkedCandidates };
  }

  // Add skills filter
  if (skillsParams.length > 0) {
    query.skills = { $in: skillsParams };
  }

  // Add programs filter
  if (programsParams.length > 0) {
    query.programs = { $in: programsParams };
  }

  // Add education filter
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
      // If search returns no IDs, no candidates will match overall query
      query._id = { $in: [] }; // Ensure query returns nothing
    } else {
      query._id = { $in: matchingIds };
    }
  }
  // --- End Search Query Handling ---

  /*===============================================
=          Fetch Candidates           =
===============================================*/

  const candidates = await Candidate.find(query)
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ userId: UserType }>("userId")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .lean();

  // If anonymous is set in the URL, shuffle the candidates:
  const isAnonymous = url.searchParams.has("anonymous");

  if (isAnonymous && candidates.length > 1) {
    for (let i = candidates.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
  }
  /*===============================================
  =          Fetch Filter Data            =
  ===============================================*/

  const [educationsData, skillsData, programsData] = await Promise.all([
    Education.find().lean(),
    Skill.find().lean(),
    Program.find().lean(),
  ]);

  // Return candidates and filter data with bookmarked status
  return {
    candidates: candidates.map((candidate) => ({
      ...candidate,
      isBookmarked: bookmarkedCandidates.includes(candidate._id.toString()),
    })),
    educations: educationsData,
    skills: skillsData,
    programs: programsData,
    currentUser,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  // Destructure directly - loader errors should be caught by RR error boundaries
  const { candidates, educations, skills, programs, currentUser } = loaderData;

  // Reintroduce useNavigation for loading state
  const navigation = useNavigation();
  // Reintroduce useSearchParams to pass to children for controlled state
  const [searchParams] = useSearchParams();
  const isAnonymous = searchParams.has("anonymous");

  const isLoading = navigation.state === "loading"; // Use navigation state

  return (
    <main>
      {!currentUser && <Hero />}
      <div
        className={`${currentUser ? "mt-28" : "mt-10"} flex flex-col gap-6 px-4 md:flex-row md:px-10`}
      >
        <div className="md:sticky md:top-10 md:h-screen md:w-1/3 md:overflow-y-auto">
          <FilterSidebar
            educations={educations as unknown as EducationType[]}
            skills={skills as unknown as SkillType[]}
            programs={programs as unknown as ProgramType[]}
            // Pass searchParams for defaultChecked state
            currentFilters={searchParams}
          />
        </div>
        <div className="w-full">
          <SearchControls
            // Pass searchParams for default values
            currentFilters={searchParams}
            role={currentUser?.role}
          />

          <div
            className={`mt-6 pb-6 transition-opacity duration-200 ${isLoading ? "opacity-50" : "opacity-100"}`}
          >
            {isAnonymous ? (
              <div className="mt-16 text-center">
                <p className="mb-8 text-xl">Shuffling candidates…</p>
                <div className="flex items-center justify-center space-x-1">
                  <span className="sr-only">Loading...</span>
                  <div className="h-3 w-3 animate-bounce rounded-full bg-neutral-300 [animation-delay:-0.3s]"></div>
                  <div className="h-3 w-3 animate-bounce rounded-full bg-neutral-500 [animation-delay:-0.15s]"></div>
                  <div className="h-3 w-3 animate-bounce rounded-full bg-neutral-600"></div>
                </div>
              </div>
            ) : candidates.length === 0 ? (
              <div className="rounded-lg bg-gray-50 p-8 text-center text-gray-600">
                <h3 className="mb-2 text-lg font-medium">
                  No candidates available
                </h3>
                <p>There are currently no candidates matching your filters.</p>
              </div>
            ) : (
              <div className="flex flex-col gap-10">
                {isAnonymous && (
                  <div className="rounded-md bg-yellow-50 p-4 text-sm text-yellow-700">
                    Kandidatliste er anonymiseret og vist i tilfældig
                    rækkefølge.
                  </div>
                )}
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
