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
    <Card className={`overflow-hidden py-0 h-[300px] ${className}`}>
      {/* Desktop Layout - Side Image */}
      <div className="hidden sm:flex h-full">
        {/* Profile Image Column */}
        <div className="w-[180px] relative flex-shrink-0">
          <img
            src={candidate.profileImage}
            alt={`Profile of ${candidate.name}`}
            className="absolute inset-0 w-full h-full object-cover"
          />
          <div className="absolute bottom-0 left-0 right-0 bg-[#252887] text-white text-xs py-1 px-2 text-center">
            {candidate.category}
          </div>
        </div>

        {/* Content Column */}
        <CardContent className="flex-1 p-4 relative flex flex-col overflow-hidden">
          {/* Bookmark Icon */}
          <button
            className="absolute right-4 top-4 text-gray-400 hover:text-blue-600"
            aria-label={
              candidate.bookmarked ? "Remove bookmark" : "Add bookmark"
            }
          >
            <Bookmark fill={candidate.bookmarked ? "currentColor" : "none"} />
          </button>

          {/* Header Information */}
          <div className="mb-3">
            <h3 className="text-lg font-semibold truncate">{candidate.name}</h3>
            <div className="text-sm text-gray-600 truncate">
              {candidate.position}
              <span className="text-xs ml-2 text-gray-500">
                {candidate.dateRange.start} - {candidate.dateRange.end}
              </span>
            </div>
          </div>

          {/* Skills Section */}
          <div className="mb-3">
            <h4 className="text-sm font-medium mb-1.5">Skills</h4>
            <BadgeContainer items={candidate.skills} />
          </div>

          {/* Tools & Programs Section */}
          <div className="mb-3">
            <h4 className="text-sm font-medium mb-1.5">Tools & Programs</h4>
            <BadgeContainer items={candidate.toolsAndPrograms} />
          </div>

          {/* Description */}
          <p className="text-sm text-gray-700 line-clamp-3 overflow-hidden mt-auto">
            {candidate.description}
          </p>
        </CardContent>
      </div>

      {/* Mobile Layout - Avatar */}
      <CardContent className="sm:hidden p-4 relative h-full flex flex-col">
        {/* Bookmark Icon */}
        <button
          className="absolute right-4 top-4 text-gray-400 hover:text-blue-600"
          aria-label={candidate.bookmarked ? "Remove bookmark" : "Add bookmark"}
        >
          <Bookmark fill={candidate.bookmarked ? "currentColor" : "none"} />
        </button>

        {/* Header with Avatar */}
        <div className="flex items-start gap-3 mb-3">
          {/* Avatar */}
          <div className="w-20 h-20 rounded-full overflow-hidden flex-shrink-0 border-2 border-[#252887]">
            <img
              src={candidate.profileImage}
              alt={`Profile of ${candidate.name}`}
              className="w-full h-full object-cover"
            />
          </div>

          {/* Name and Position */}
          <div className="overflow-hidden">
            <h3 className="text-lg font-semibold truncate">{candidate.name}</h3>
            <div className="text-sm text-gray-600 mb-1 truncate">
              {candidate.position}
              <span className="text-xs ml-2 text-gray-500">
                {candidate.dateRange.start} - {candidate.dateRange.end}
              </span>
            </div>
            <Badge
              variant="default"
              className="text-xs py-1 px-2 bg-[#252887] text-white"
            >
              {candidate.category}
            </Badge>
          </div>
        </div>

        {/* Skills Section */}
        <div className="mb-3">
          <h4 className="text-sm font-medium mb-1.5">Skills</h4>
          <BadgeContainer items={candidate.skills} />
        </div>

        {/* Tools & Programs Section */}
        <div className="mb-3">
          <h4 className="text-sm font-medium mb-1.5">Tools & Programs</h4>
          <BadgeContainer items={candidate.toolsAndPrograms} />
        </div>

        {/* Description */}
        <p className="text-sm text-gray-700 line-clamp-2 overflow-hidden mt-auto">
          {candidate.description}
        </p>
      </CardContent>
    </Card>
  );
}
