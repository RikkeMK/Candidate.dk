import { StatCard } from "~/components/admin/StatCard";
import { GraduationCapIcon, BriefcaseIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";
import { ContactedEducationsChart } from "../ui/charts/contacted-educations";
import { useSearchParams } from "react-router";
import Paragraph from "../typography/Paragraph";
import { format } from "date-fns";

interface CandidatesContentProps {
  internshipCandidates: number;
  partTimeCandidates: number;
  fullTimeCandidates: number;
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

export function CandidatesContent({
  internshipCandidates,
  partTimeCandidates,
  fullTimeCandidates,
  educationStats,
  contactedEducations,
}: CandidatesContentProps) {
  const [searchParams] = useSearchParams();
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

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
  const contactedEducationsData = [
    {
      channel: "Web Development",
      count: contactCountMap.get("Web Development") || 0,
    },
    {
      channel: "Multimedia Design",
      count: contactCountMap.get("Multimedia Design") || 0,
    },
    {
      channel: "Digital Concept Development",
      count: contactCountMap.get("Digital Concept Development") || 0,
    },
  ];

  // Create a description for the chart
  // based on the date range parameters
  let chartDescription =
    "Distribution of educations among candidates contacted by recruiters";

  if (fromParam && toParam) {
    chartDescription += ` from ${format(new Date(fromParam), "MMM d, yyyy")} to ${format(new Date(toParam), "MMM d, yyyy")}`;
  } else if (fromParam) {
    chartDescription += ` since ${format(new Date(fromParam), "MMM d, yyyy")}`;
  } else if (toParam) {
    chartDescription += ` until ${format(new Date(toParam), "MMM d, yyyy")}`;
  }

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
          What caught the recruiters’ attention?
        </Heading2>
        <Paragraph className="text-muted-foreground col-span-2">
          Candidates they contacted — their education, how complete their
          profiles were, and the details that mattered most
        </Paragraph>
        <div className="col-span-2 md:col-span-1">
          <ContactedEducationsChart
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
