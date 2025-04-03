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
import type { CandidateData } from "~/components/CandidateCard";
import { objectIdToString } from "~/lib/objectId";

import PersonalVideo from "~/components/candidate-profile/PersonalVideo";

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

// Example candidates data for demonstration
const candidates: CandidateData[] = [
  {
    id: "1",
    name: "Nikolai Heeg",
    position: "Internship",
    dateRange: {
      start: "05/06/2023",
      end: "10/10/2023",
    },
    skills: [
      "Frontend development",
      "Backend development",
      "Project Management",
      "UX",
    ],
    toolsAndPrograms: [
      "React",
      "HTML, CSS & JS",
      "WordPress",
      "Figma",
      "MongoDB",
      "VS Code",
      "Git & GitHub",
    ],
    description:
      "Fullstack webudvikler med erfaring indenfor backend. Udover at arbejde med design og digitalt, har jeg også arbejdet med CX, Swift, Python, Java og SQL...",
    profileImage:
      "https://images.unsplash.com/photo-1633332755192-727a05c4013d?q=80&w=1160&auto=format&fit=crop",
    category: "Web Development",
    bookmarked: false,
  },
  {
    id: "2",
    name: "Sara Jensen",
    position: "Internship",
    dateRange: {
      start: "01/08/2023",
      end: "01/02/2024",
    },
    skills: [
      "UX Design",
      "Frontend development",
      "User Research",
      "Prototyping",
    ],
    toolsAndPrograms: [
      "Figma",
      "Adobe XD",
      "Sketch",
      "HTML, CSS & JS",
      "React",
    ],
    description:
      "UX designer med fokus på brugercentreret design og frontend-implementering. Erfaring med research, prototyping og brugertests...",
    profileImage:
      "https://images.unsplash.com/photo-1494790108377-be9c29b29330?q=80&w=1160&auto=format&fit=crop",
    category: "UX Design",
    bookmarked: true,
  },
  {
    id: "3",
    name: "Martin Andersen",
    position: "Full-time Position",
    dateRange: {
      start: "15/03/2023",
      end: "15/09/2023",
    },
    skills: [
      "Graphic Design",
      "Digital Marketing",
      "Video Production",
      "Social Media Management",
    ],
    toolsAndPrograms: [
      "Adobe Creative Suite",
      "Premiere Pro",
      "After Effects",
      "WordPress",
      "Canva",
      "HootSuite",
    ],
    description:
      "Digital designer med speciale i visuel kommunikation og videoproduktion. Erfaring med kampagner på sociale medier og branding af digitale platforme...",
    profileImage:
      "https://images.unsplash.com/photo-1564564321837-a57b7070ac4f?q=80&w=1160&auto=format&fit=crop",
    category: "Digital Design",
    bookmarked: false,
  },
];

export async function loader({ params, request }: Route.LoaderArgs) {
  const educations = (await Education.find().lean()).map((education) => ({
    id: objectIdToString(education._id),
    title: education.title,
  }));
  const skills = (await Skill.find().lean()).map((skill) => ({
    id: objectIdToString(skill._id),
    title: skill.title,
  }));
  const programs = (await Program.find().lean()).map((program) => ({
    id: objectIdToString(program._id),
    title: program.title,
  }));

  if (!educations || educations.length === 0) {
    throw new Response("No educations", { status: 404 });
  }

  if (!skills || skills.length === 0) {
    throw new Response("No skills", { status: 404 });
  }

  if (!programs || programs.length === 0) {
    throw new Response("No programs", { status: 404 });
  }
  return { educations, skills, programs };
}

export default function Home({ loaderData }: Route.ComponentProps) {
  const { educations, skills, programs } = loaderData;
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
              {/* Show all cards */}
              {candidates.map((candidate, index) => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
