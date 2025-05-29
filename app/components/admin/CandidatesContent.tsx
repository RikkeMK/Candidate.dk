import { StatCard } from "~/components/admin/StatCard";
import { GraduationCapIcon, BriefcaseIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";
import { BarChartHzCom } from "../ui/charts/bar-chart-label";

interface CandidatesContentProps {
  internshipCandidates: number;
  partTimeCandidates: number;
  fullTimeCandidates: number;
  reasonStats: Array<{
    _id: string;
    reason: string;
    count: number;
  }>;
  educationStats: Array<{
    _id: string;
    title: string;
    count: number;
  }>;
}

const chartConfig = {
  count: { label: "Count", color: "var(--blue)" },
  reason: { color: "hsl(var(--background))" },
};

export function CandidatesContent({
  internshipCandidates,
  partTimeCandidates,
  fullTimeCandidates,
  educationStats,
  reasonStats,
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
      <div className="grid grid-cols-3 gap-4">
        <BarChartHzCom
          data={reasonStats}
          config={chartConfig}
          xKey="reason"
          yKey="count"
          title="Internship Sources"
          description="How candidates found their internships"
        />
      </div>
    </>
  );
}
