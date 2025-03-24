import type { Route } from "./+types/home";
import Hero from "~/components/Hero";
import FilterSidebar from "~/components/FilterSidebar";
import SearchControls from "~/components/SearchControls";
import { CardHeader, CardTitle } from "~/components/ui/card";
import { Card } from "~/components/ui/card";
import CandidateCard from "~/components/CandidateCard";
import type { CandidateData } from "~/components/CandidateCard";
import { useState } from "react";
import { Button } from "~/components/ui/button";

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

export default function Home() {
  // Hardcoded authentication state (false by default)
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  return (
    <main>
      <Hero />
      <div className="flex flex-col md:flex-row px-4 md:px-10 mt-10 gap-6">
        <FilterSidebar />
        <div className="w-full">
          <SearchControls />

          <div className="relative mt-6 pb-6">
            <div className="flex flex-col gap-10">
              {/* Show all cards regardless of auth state */}
              {candidates.map((candidate, index) => (
                <CandidateCard key={candidate.id} candidate={candidate} />
              ))}
            </div>

            {/* Auth overlay with gradient fade effect that appears after the second card */}
            {!isAuthenticated && (
              <div className="absolute inset-0 pointer-events-none">
                {/* Gradient fade background - transparent at top, opaque at bottom */}
                <div
                  className="absolute inset-0 bg-gradient-to-b from-transparent via-white/50 to-white"
                  style={{
                    top: "650px", // Position after the second card (adjustable)
                    background:
                      "linear-gradient(to bottom, rgba(255,255,255,0) 0%, rgba(255,255,255,0.8) 20%, rgba(255,255,255,0.95) 100%)",
                  }}
                />

                {/* Sign in button - positioned in the middle of the fade area */}
                <div
                  className="absolute left-0 right-0 flex flex-col items-center justify-center pointer-events-auto"
                  style={{ bottom: "200px" }}
                >
                  {" "}
                  {/* Position for the button (adjustable) */}
                  <h3 className="text-[#252887] font-semibold text-xl mb-3">
                    See More Candidates
                  </h3>
                  <Button className="bg-[#252887] hover:bg-[#1a1c5e]">
                    Sign in to continue
                  </Button>
                </div>
              </div>
            )}

            {/* For testing purposes - toggle authentication */}
            <div className="mt-8 text-center">
              <Button
                onClick={() => setIsAuthenticated(!isAuthenticated)}
                className="bg-[#252887] hover:bg-[#1a1c5e]"
              ></Button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
