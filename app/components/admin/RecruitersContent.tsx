import { StatCard } from "~/components/admin/StatCard";
import { BuildingIcon, EyeIcon, MailIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";
import { LineChartDefault } from "../ui/charts/line-chart-default";
import { TopFilterList } from "../ui/charts/top-filter";
import { BarChartHorizontal } from "../ui/charts/bar-chart-horizontal";
import { BarChartCom } from "../ui/charts/bar-chart";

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
  contactedCandidates?: number;
  prevContactedCandidates?: number;
  topSkills?: { name: string; count: number; previousCount: number }[];
  topPrograms?: { name: string; count: number; previousCount: number }[];
  topEducations?: { name: string; count: number }[];
  searchModeStats: { mode: string; count: number }[];
}

const chartConfig = {
  views: { label: "Views", color: "#242887" },
  filter: { label: "Searches", color: "#242887" },
  count: { label: "Count", color: "#242887" },
};

export function RecruitersContent({
  totalCompanies,
  prev,
  viewLogStats = [],
  uniqueRecruiterViews = 0,
  prevTotalViews = 0,
  prevUniqueRecruiterViews = 0,
  contactedCandidates = 0,
  prevContactedCandidates = 0,
  topSkills = [],
  topPrograms = [],
  topEducations = [],
  searchModeStats = [],
}: RecruitersContentProps) {
  // Calculate total views for StatCard
  const totalViews = viewLogStats.reduce((sum, item) => sum + item.views, 0);

  return (
    <>
      <Heading2 className="mb-4">Recruiter details</Heading2>
      <div className="mb-6 grid gap-4 md:grid-cols-4">
        <StatCard
          title="Recruiter profiles"
          value={totalCompanies}
          difference={totalCompanies - prev}
          icon={<BuildingIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Recruiters viewing candidates"
          value={uniqueRecruiterViews}
          icon={<EyeIcon className="h-4 w-4" />}
          difference={uniqueRecruiterViews - prevUniqueRecruiterViews}
        />
        <StatCard
          title="Candidate profile views"
          value={totalViews}
          icon={<EyeIcon className="h-4 w-4" />}
          difference={totalViews - prevTotalViews}
        />
        <StatCard
          title="Contacted candidates"
          value={contactedCandidates}
          icon={<MailIcon className="h-4 w-4" />}
          difference={contactedCandidates - prevContactedCandidates}
          description="Candidates who have received at least one contact request"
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

      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-2">
        <TopFilterList
          title="Top skills searched"
          description="The most frequently used skills filters in recruiter searches"
          data={topSkills.map((s) => ({
            label: s.name,
            value: s.count,
            previousValue: s.previousCount,
          }))}
          unit="searches"
        />
        <TopFilterList
          title="Top programs searched"
          description="The most frequently used programs filters in recruiter searches"
          data={topPrograms.map((p) => ({
            label: p.name,
            value: p.count,
            previousValue: p.previousCount,
          }))}
          unit="searches"
        />
      </div>
      <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-2">
        <BarChartHorizontal
          title="Top Educations Searched"
          description="The most frequently used Educations as search filters"
          data={topEducations.map((e) => ({
            channel: e.name,
            count: e.count,
          }))}
          xKey="channel"
          yKey="count"
          config={chartConfig}
        />
        <BarChartHorizontal
          title="Search Mode Usage"
          description="Number of searches using each search mode"
          data={searchModeStats.map((item) => ({
            name: item.mode,
            count: item.count,
          }))}
          config={chartConfig}
          xKey="name"
          yKey="count"
        />
      </div>
    </>
  );
}
