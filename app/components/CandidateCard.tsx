import { Card, CardContent } from "~/components/ui/card";
import { Badge } from "~/components/ui/badge";
import { Bookmark } from "lucide-react";
import { Avatar } from "~/components/ui/avatar";
import BadgeContainer from "~/components/BadgeContainer";

/*===============================================
=          Quick mockup component for candidate  =
=          cards. Will be replaced with actual component.                   =
===============================================*/

// Type definition for candidate data
export type CandidateData = {
  id: string;
  name: string;
  position: string;
  dateRange: {
    start: string;
    end: string;
  };
  skills: string[];
  toolsAndPrograms: string[];
  description: string;
  profileImage: string;
  category: string;
  bookmarked?: boolean;
};

// Example data structure that will be replaced with database values
const exampleCandidate: CandidateData = {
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
};

type CandidateCardProps = {
  candidate?: CandidateData;
  className?: string;
};

export default function CandidateCard({
  candidate = exampleCandidate,
  className,
}: CandidateCardProps) {
  return (
    <Card className={`h-[300px] overflow-hidden py-0 ${className}`}>
      {/* Desktop Layout - Side Image */}
      <div className="hidden h-full sm:flex">
        {/* Profile Image Column */}
        <div className="relative w-[180px] flex-shrink-0">
          <img
            src={candidate.profileImage}
            alt={`Profile of ${candidate.name}`}
            className="absolute inset-0 h-full w-full object-cover"
          />
          <div className="absolute right-0 bottom-0 left-0 bg-[#252887] px-2 py-1 text-center text-xs text-white">
            {candidate.category}
          </div>
        </div>

        {/* Content Column */}
        <CardContent className="relative flex flex-1 flex-col overflow-hidden p-4">
          {/* Bookmark Icon */}
          <button
            className="absolute top-4 right-4 text-gray-400 hover:text-blue-600"
            aria-label={
              candidate.bookmarked ? "Remove bookmark" : "Add bookmark"
            }
          >
            <Bookmark fill={candidate.bookmarked ? "currentColor" : "none"} />
          </button>

          {/* Header Information */}
          <div className="mb-3">
            <h3 className="truncate text-lg font-semibold">{candidate.name}</h3>
            <div className="truncate text-sm text-gray-600">
              {candidate.position}
              <span className="ml-2 text-xs text-gray-500">
                {candidate.dateRange.start} - {candidate.dateRange.end}
              </span>
            </div>
          </div>

          {/* Skills Section */}
          <div className="mb-3">
            <h4 className="mb-1.5 text-sm font-medium">Skills</h4>
            <BadgeContainer items={candidate.skills} />
          </div>

          {/* Tools & Programs Section */}
          <div className="mb-3">
            <h4 className="mb-1.5 text-sm font-medium">Tools & Programs</h4>
            <BadgeContainer items={candidate.toolsAndPrograms} />
          </div>

          {/* Description */}
          <p className="mt-auto line-clamp-3 overflow-hidden text-sm text-gray-700">
            {candidate.description}
          </p>
        </CardContent>
      </div>

      {/* Mobile Layout - Avatar */}
      <CardContent className="relative flex h-full flex-col p-4 sm:hidden">
        {/* Bookmark Icon */}
        <button
          className="absolute top-4 right-4 text-gray-400 hover:text-blue-600"
          aria-label={candidate.bookmarked ? "Remove bookmark" : "Add bookmark"}
        >
          <Bookmark fill={candidate.bookmarked ? "currentColor" : "none"} />
        </button>

        {/* Header with Avatar */}
        <div className="mb-3 flex items-start gap-3">
          {/* Avatar */}
          <div className="h-20 w-20 flex-shrink-0 overflow-hidden rounded-full border-2 border-[#252887]">
            <img
              src={candidate.profileImage}
              alt={`Profile of ${candidate.name}`}
              className="h-full w-full object-cover"
            />
          </div>

          {/* Name and Position */}
          <div className="overflow-hidden">
            <h3 className="truncate text-lg font-semibold">{candidate.name}</h3>
            <div className="mb-1 truncate text-sm text-gray-600">
              {candidate.position}
              <span className="ml-2 text-xs text-gray-500">
                {candidate.dateRange.start} - {candidate.dateRange.end}
              </span>
            </div>
            <Badge
              variant="default"
              className="bg-[#252887] px-2 py-1 text-xs text-white"
            >
              {candidate.category}
            </Badge>
          </div>
        </div>

        {/* Skills Section */}
        <div className="mb-3">
          <h4 className="mb-1.5 text-sm font-medium">Skills</h4>
          <BadgeContainer items={candidate.skills} />
        </div>

        {/* Tools & Programs Section */}
        <div className="mb-3">
          <h4 className="mb-1.5 text-sm font-medium">Tools & Programs</h4>
          <BadgeContainer items={candidate.toolsAndPrograms} />
        </div>

        {/* Description */}
        <p className="mt-auto line-clamp-2 overflow-hidden text-sm text-gray-700">
          {candidate.description}
        </p>
      </CardContent>
    </Card>
  );
}
