import { StatCard } from "~/components/admin/StatCard";
import { GraduationCapIcon, BriefcaseIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";

interface CandidatesContentProps {
  internshipCandidates: number;
  partTimeCandidates: number;
  fullTimeCandidates: number;
  educationStats: Array<{
    _id: string;
    title: string;
    count: number;
  }>;
}

export function CandidatesContent({
  internshipCandidates,
  partTimeCandidates,
  fullTimeCandidates,
  educationStats,
}: CandidatesContentProps) {
  return (
    <>
      <Heading2 className="mb-4 font-bold">Candidate details</Heading2>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Searching for internships"
          value={internshipCandidates}
          icon={<GraduationCapIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for part-time jobs"
          value={partTimeCandidates}
          icon={<BriefcaseIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for full-time jobs"
          value={fullTimeCandidates}
          icon={<BriefcaseIcon className="h-4 w-4" />}
        />
      </div>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {educationStats.map((education) => (
          <StatCard
            key={education._id}
            title={`Studying ${education.title}`}
            value={education.count}
            icon={<GraduationCapIcon className="h-4 w-4" />}
          />
        ))}
      </div>
    </>
  );
}
