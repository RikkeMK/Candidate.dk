import type { Route } from "./+types/home";
import Hero from "~/components/Hero";
import FilterSidebar from "~/components/FilterSidebar";
import SearchControls from "~/components/SearchControls";
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Card } from "~/components/ui/card";
import CandidateCard from "~/components/CandidateCard";
import Education from "~/db/models/Education";
import Skill from "~/db/models/Skill";
import Program from "~/db/models/Program";
import PersonalVideo from "~/components/candidate-profile/PersonalVideo";
import Candidate from "~/db/models/Candidate";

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
  const educations = await Education.find().lean();
  const skills = await Skill.find().lean();
  const programs = await Program.find().lean();
  const candidates = await Candidate.find({ visible: true })
    .populate("userId", "firstName lastName email phone")
    .populate("skills", "title")
    .populate("educationId", "title")
    .lean();

  if (!educations || educations.length === 0) {
    throw new Response("No educations", { status: 404 });
  }

  if (!skills || skills.length === 0) {
    throw new Response("No skills");
  }

  if (!programs || programs.length === 0) {
    throw new Response("No programs", { status: 404 });
  }
  return { educations, skills, programs, candidates };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { educations, skills, programs, candidates } = loaderData;
  console.log("Candidates: ", candidates);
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
            <div className="flex flex-col gap-10">
              {/* Show all cards
              {candidates.map((candidate, index) => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))} */}
              {candidates.map((candidate) => (
                <div key={candidate._id}>
                  <h2>
                    {candidate.userId?.firstName} {candidate.userId?.lastName}
                  </h2>
                  <p>{candidate.description}</p>
                  <p>{candidate.userId?.email}</p>
                  <p>{candidate.userId?.phone}</p>
                  <p>{candidate.educationId?.title || "No education listed"}</p>
                  <p>
                    {candidate.skills?.map((skill) => skill.title).join(", ") ||
                      "No skills listed"}
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
