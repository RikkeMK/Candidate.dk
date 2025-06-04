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
  uniqueRecruiterViews: number;
  prevTotalViews?: number;
  prevUniqueRecruiterViews?: number;
}

const chartConfig = {
  views: { label: "Views", color: "#242887" },
};

export function RecruitersContent({
  totalCompanies,
  prev,
  viewLogStats = [],
  uniqueRecruiterViews = 0,
  prevTotalViews = 0,
  prevUniqueRecruiterViews = 0,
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
          difference={totalViews - prevTotalViews}
          description="Total candidate profile views"
        />
        <StatCard
          title="Companies viewing profiles"
          value={uniqueRecruiterViews}
          icon={<EyeIcon className="h-4 w-4" />}
          difference={uniqueRecruiterViews - prevUniqueRecruiterViews}
          description="Companies that have viewed at least one candidate profile"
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
