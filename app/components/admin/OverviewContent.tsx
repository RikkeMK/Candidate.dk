import { StatCard } from "~/components/admin/StatCard";
import { Users2Icon, EyeIcon, EyeOffIcon, BuildingIcon } from "lucide-react";
import { BarChartHz } from "../ui/charts/contacted-educations";
import { useSearchParams } from "react-router";
import { format } from "date-fns";
import { CompletionCorrelationChart } from "../ui/charts/completion-correlation-chart";

interface OverviewContentProps {
  totalCandidates: number;
  publicCandidates: number;
  privateCandidates: number;
  totalCompanies: number;
  contactedEducations?: Array<{ channel: string; count: number }>;
  contactRateByCompletionLevel: any[];
}

export function OverviewContent({
  totalCandidates,
  publicCandidates,
  privateCandidates,
  totalCompanies,
  contactedEducations = [],
  contactRateByCompletionLevel,
}: OverviewContentProps) {
  const [searchParams] = useSearchParams();
  const fromParam = searchParams.get("from");
  const toParam = searchParams.get("to");

  const chartConfig = {
    count: { label: "Contacted count", color: "#242887" },
    average: { label: "Average contacts", color: "#242887" },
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

  // Create a title that includes the date range info
  let chartTitle = "Most contacted educations";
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
      <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <StatCard
          title="Total candidates"
          value={totalCandidates}
          icon={<Users2Icon className="h-4 w-4" />}
          description="All registered candidates"
        />
        <StatCard
          title="Total companies"
          value={totalCompanies}
          icon={<BuildingIcon className="h-4 w-4" />}
          description="Total registered companies"
        />
        <StatCard
          title="Public profiles"
          value={publicCandidates}
          icon={<EyeIcon className="h-4 w-4" />}
          description="Candidates visible to recruiters"
        />
        <StatCard
          title="Private profiles"
          value={privateCandidates}
          icon={<EyeOffIcon className="h-4 w-4" />}
          description="Candidates not visible to recruiters"
        />
        {/* Most contacted education chart */}
        <div className="col-span-2">
          <BarChartHz
            data={contactedEducationsData}
            config={chartConfig}
            xKey="channel"
            yKey="count"
            title={chartTitle}
            description={chartDescription}
          />
        </div>
        <div className="col-span-2">
          <CompletionCorrelationChart
            completenessData={contactRateByCompletionLevel}
            config={chartConfig}
          />
        </div>
      </div>
    </>
  );
}
