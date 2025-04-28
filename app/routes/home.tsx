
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
import { getUser } from "~/services/auth.server";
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
  // Add back employmentType if needed later

  // Build query for MongoDB
  const query: any = {};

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

  // Get current user to check bookmarked status
  const currentUser = await getUser(request);
  let bookmarkedCandidates: string[] = [];

  if (currentUser) {
    const recruiter = await Recruiter.findOne({ userId: currentUser._id });
    if (recruiter && recruiter.bookmarkedCandidates) {
      bookmarkedCandidates = recruiter.bookmarkedCandidates.map((id) =>
        id.toString(),
      );
    }
  }

  // Return candidates and filter data with bookmarked status
  return {
    candidates: candidates.map((candidate) => ({
      ...candidate,
      isBookmarked: bookmarkedCandidates.includes(candidate._id.toString()),
    })),
    educations: educationsData,
    skills: skillsData,
    programs: programsData,
  };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  // Destructure directly - loader errors should be caught by RR error boundaries
  const { candidates, educations, skills, programs } = loaderData;

  // Reintroduce useNavigation for loading state
  const navigation = useNavigation();
  // Reintroduce useSearchParams to pass to children for controlled state
  const [searchParams] = useSearchParams();
  const isAnonymous = searchParams.has("anonymous");

  const isLoading = navigation.state === "loading"; // Use navigation state

  return (
    <main>
      <Hero />
      <div className="mt-10 flex flex-col gap-6 px-4 md:flex-row md:px-10">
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
          />

          <div
            className={`mt-6 pb-6 transition-opacity duration-200 ${isLoading ? "opacity-50" : "opacity-100"}`}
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
                  />
                    to={`/candidates/${objectIdToString(candidateItem._id)}`}
                  >
                    <CandidateCard
                      candidate={candidateItem}
                      isAnonymous={isAnonymous}
                    />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

export async function action({ request }: Route.ActionArgs) {
  // Get the current user
  const currentUser = await getUser(request);
  if (!currentUser) {
    return { error: "You must be logged in to bookmark candidates" };
  }

  const formData = new URLSearchParams(await request.text());
  const actionType = formData.get("_action");

  // Handle form submission for toggling bookmark
  if (actionType === "toggleSave") {
    const candidateId = formData.get("candidateId");
    if (!candidateId) {
      return { error: "Candidate ID is required" };
    }

    try {
      // Find the candidate to ensure it exists
      const candidate = await Candidate.findById(candidateId);
      if (!candidate) {
        return { error: "Candidate not found" };
      }

      // Find the recruiter profile for the current user
      const recruiter = await Recruiter.findOne({ userId: currentUser._id });
      if (!recruiter) {
        return { error: "Recruiter profile not found" };
      }

      // Check if the candidate is already bookmarked
      const isBookmarked = recruiter.bookmarkedCandidates.some(
        (id) => id.toString() === candidateId,
      );

      if (isBookmarked) {
        // Remove the candidate from bookmarks
        await Recruiter.findByIdAndUpdate(recruiter._id, {
          $pull: { bookmarkedCandidates: candidateId },
        });
        return { success: true, isBookmarked: false };
      } else {
        // Add the candidate to bookmarks
        await Recruiter.findByIdAndUpdate(recruiter._id, {
          $addToSet: { bookmarkedCandidates: candidateId },
        });
        return { success: true, isBookmarked: true };
      }
    } catch (error) {
      return { error: "Failed to update bookmark" };
    }
  }

  return null;
}
