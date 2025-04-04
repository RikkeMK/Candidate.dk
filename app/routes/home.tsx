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
import type { CandidateData } from "~/components/CandidateCard";
import FilterSidebar from "~/components/FilterSidebar";
import { Link } from "react-router";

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
=          Home page for the candidate          =
===============================================*/

export async function loader({ params, request }: Route.LoaderArgs) {
  // Fetch candidates with populated data
  const candidate = await Candidate.find()
    .populate<{ educationId: EducationType }>("educationId")
    .populate<{ userId: UserType }>("userId")
    .populate<{ skills: SkillType[] }>("skills")
    .populate<{ programs: ProgramType[] }>("programs")
    .lean();

  if (!candidate || candidate.length === 0) {
    throw new Response("No candidates", { status: 404 });
  }

  // Fetch unique educations, skills, and programs directly from their collections
  const [educations, skills, programs] = await Promise.all([
    Education.find().lean(),
    Skill.find().lean(),
    Program.find().lean(),
  ]);

  // Helper function to safely convert MongoDB ObjectIds to strings
  const toStringId = (doc: any) =>
    doc && doc._id ? { ...doc, _id: doc._id.toString() } : doc;

  return {
    // Convert all MongoDB ObjectIds to strings for client-side use
    candidate: candidate.map((candidate: any) => ({
      ...candidate,
      _id: candidate._id.toString(),
      userId: toStringId(candidate.userId),
      educationId: toStringId(candidate.educationId),
      skills: candidate.skills?.map(toStringId) || [],
      programs: candidate.programs?.map(toStringId) || [],
    })),

    educations: educations.map((edu: any) => ({
      id: edu._id.toString(),
      title: edu.title,
    })),
    skills: skills.map((skill: any) => ({
      id: skill._id.toString(),
      title: skill.title,
    })),
    programs: programs.map((program: any) => ({
      id: program._id.toString(),
      title: program.title,
    })),
  };
}

function formatDate(date: Date | string | null | undefined): string {
  if (!date) return "TBD";
  return new Date(date).toLocaleDateString();
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { candidate, educations, skills, programs } = loaderData;

  // Transform candidates for display
  const allCandidateData: CandidateData[] = candidate.map((item: any) => ({
    id: item._id,
    name: `${item.userId?.firstName || ""} ${item.userId?.lastName || ""}`,
    position: item.seeking || "Internship",
    dateRange: {
      start: formatDate(item.internship?.start),
      end: formatDate(item.internship?.end),
    },
    skills: item.skills?.map((skill: any) => skill.title) || [],
    toolsAndPrograms: item.programs?.map((program: any) => program.title) || [],
    description: item.description || "No description provided",
    profileImage: item.profileImage || "",
    category: item.educationId?.title || "Unknown education",
    bookmarked: false,
  }));

  return (
    <main>
      <Hero />
      <div className="mt-10 flex flex-col gap-6 px-4 md:flex-row md:px-10">
        <div className="md:sticky md:top-10 md:h-screen md:w-1/3 md:overflow-y-auto">
          <FilterSidebar
            educations={educations}
            skills={skills}
            programs={programs}
          />
        </div>
        <div className="w-full">
          <SearchControls />

          <div className="mt-6 pb-6">
            {allCandidateData.length === 0 ? (
              <div className="rounded-lg bg-gray-50 p-8 text-center text-gray-600">
                <h3 className="mb-2 text-lg font-medium">
                  No candidates available
                </h3>
                <p>There are currently no candidates in the system</p>
              </div>
            ) : (
              <div className="flex flex-col gap-10">
                {allCandidateData.map((candidateItem) => (
                  <Link
                    key={candidateItem.id}
                    to={`/candidates/${candidateItem.id}`}
                  >
                    <CandidateCard candidate={candidateItem} />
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
