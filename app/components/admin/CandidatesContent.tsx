import { StatCard } from "~/components/admin/StatCard";
import { GraduationCapIcon, BriefcaseIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";
import { BarChartHorizontal } from "../ui/charts/bar-chart-horizontal";
import Paragraph from "../typography/Paragraph";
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
  contactedEducations: Array<{
    channel: string;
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
  contactedEducations,
}: CandidatesContentProps) {
  const chartConfig = {
    count: { label: "Contacted count", color: "#242887" },
  };

  // Create a map of education names to contact counts
  const contactCountMap = new Map();
  contactedEducations.forEach((item) => {
    contactCountMap.set(item.channel, item.count);
  });

  // Create education data with all educations
  // or 0 if no contacts for that education
  const contactedEducationsData = educationStats.map((education) => {
    return {
      channel: education.title,
      count: contactCountMap.get(education.title) || 0,
    };
  });

  // Create fallback data for reasonStats to ensure all categories are shown
  const allReasons = ["Candidate.dk", "Elsewhere"];
  const reasonCountMap = new Map();
  reasonStats.forEach((item) => {
    reasonCountMap.set(item.reason, item.count);
  });

  const reasonStatsData = allReasons.map((reason) => ({
    reason,
    count: reasonCountMap.get(reason) || 0,
  }));

  return (
    <>
      <Heading2 className="mb-4">Candidate details</Heading2>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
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
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {educationStats.map((education) => (
          <StatCard
            key={education._id}
            title={`Studying ${education.title}`}
            value={education.count}
            icon={<GraduationCapIcon className="h-4 w-4" />}
          />
        ))}
      </div>

      <section className="col-span-2 mt-4 grid grid-cols-2 gap-4">
        <Heading2 className="col-span-2">
          Where did candidates find their internship?
        </Heading2>
        <Paragraph className="text-muted-foreground col-span-2">
          How candidates found their internships, based on the data provided by
          them.
        </Paragraph>
        <div className="col-span-2 md:col-span-1">
          <BarChartHorizontal
            data={reasonStatsData}
            config={chartConfig}
            xKey="reason"
            yKey="count"
            title="Internship sources"
            description="Distribution of internship sources among candidates"
          />
        </div>
      </section>

      <section className="col-span-2 mt-4 grid grid-cols-2 gap-4">
        <Heading2 className="col-span-2">
          What caught the recruiters’ attention?
        </Heading2>
        <Paragraph className="text-muted-foreground col-span-2">
          Candidates they contacted — their education, how complete their
          profiles were, and the details that mattered most
        </Paragraph>
        <div className="col-span-2 md:col-span-1">
          <BarChartHorizontal
            data={contactedEducationsData}
            config={chartConfig}
            xKey="channel"
            yKey="count"
            description="Distribution of educations among candidates contacted by recruiters"
            title="Most contacted educations"
          />
        </div>
      </section>
    </>
  );
}
