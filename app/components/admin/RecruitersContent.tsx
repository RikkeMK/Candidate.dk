import { StatCard } from "~/components/admin/StatCard";
import { BuildingIcon, EyeIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";
import { LineChartDefault } from "../ui/charts/line-chart-default";

interface RecruitersContentProps {
  totalCompanies: number;
  prev: number;
  viewLogStats?: Array<{
    date: string;
    views: number;
  }>;
}

const chartConfig = {
  views: { label: "Views", color: "#242887" },
};

export function RecruitersContent({
  totalCompanies,
  prev,
  viewLogStats = [],
}: RecruitersContentProps) {
  // Calculate total views for StatCard
  const totalViews = viewLogStats.reduce((sum, item) => sum + item.views, 0);

  return (
    <>
      <Heading2 className="mb-4">Recruiter details</Heading2>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Company profiles"
          value={totalCompanies}
          difference={totalCompanies - prev}
          icon={<BuildingIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Candidate profile views"
          value={totalViews}
          icon={<EyeIcon className="h-4 w-4" />}
          difference={totalViews - prev}
          description="Total candidate profile views"
        />
      </div>
      <LineChartDefault
        title="Candidate profile views over time"
        description="Number of candidate profiles that recruiters have viewed over time"
        config={chartConfig}
        xKey="date"
        yKey="views"
        data={viewLogStats}
        yAxisLabel="Views"
      />
    </>
  );
}
