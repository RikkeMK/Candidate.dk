import { StatCard } from "~/components/admin/StatCard";
import { Users2Icon, EyeIcon, EyeOffIcon, BuildingIcon } from "lucide-react";
import type { SnapshotType } from "~/db/models/Snapshots";
import { TopListChart } from "~/components/ui/charts/top10";
import { AreaChartStackedWide } from "../ui/charts/area-chart-stacked2";

// typescript usage
interface OverviewContentProps {
  snapshotTo: SnapshotType;
  snapshotFrom: SnapshotType;
  topViewedCandidates?: Array<{
    id: string;
    label: string;
    value: number;
  }>;
  topContactedCandidates?: Array<{
    id: string;
    label: string;
    value: number;
  }>;
  snapshots: Array<SnapshotType>;
}

export function OverviewContent({
  snapshotTo,
  snapshotFrom,
  topViewedCandidates = [],
  topContactedCandidates = [],
  snapshots,
}: OverviewContentProps) { // typescript usage
  const chartData = snapshots.map((snp) => ({
    candidates: snp.candidates ? snp.candidates.activeCount : 0,
    recruiters: snp.recruiters ? snp.recruiters.activeCount : 0,
    date: snp.time.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "short",
    }),
  }));

  const chartConfig = {
    candidates: {
      label: "Active candidates ",
      color: "var(--blue)",
    },
    recruiters: {
      label: "Active recruiters ",
      color: "var(--chart-5)",
    },
  };

  const keyArray = ["candidates", "recruiters"];

  if (
    !snapshotTo.candidates ||
    !snapshotFrom.candidates ||
    !snapshotTo.recruiters ||
    !snapshotFrom.recruiters
  ) {
    return <p>No candidates or recruiters in database snapshots</p>;
  } else {
    return (
      <>
        <div className="mb-6">
          <AreaChartStackedWide
            title="Active users"
            description={`Users who have used the platform within the last 14 days`}
            data={chartData}
            xKey="date"
            yKeys={keyArray}
            config={chartConfig}
          ></AreaChartStackedWide>
        </div>
        <div className="mb-6 grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Total candidates"
            value={snapshotTo.candidates?.count}
            difference={
              snapshotTo.candidates?.count - snapshotFrom.candidates.count
            }
            icon={<Users2Icon className="h-4 w-4" />}
            description="All registered candidates"
          />
          <StatCard
            title="Total companies"
            value={snapshotTo.recruiters.count}
            difference={
              snapshotTo.recruiters.count - snapshotFrom.recruiters.count
            }
            icon={<BuildingIcon className="h-4 w-4" />}
            description="Total registered companies"
          />
          <StatCard
            title="Public profiles"
            value={snapshotTo.candidates?.visibleCount}
            difference={
              snapshotTo.candidates.visibleCount -
              snapshotFrom.candidates.visibleCount
            }
            icon={<EyeIcon className="h-4 w-4" />}
            description="Candidates visible to recruiters"
          />
          <StatCard
            title="Private profiles"
            value={
              snapshotTo.candidates.count - snapshotTo.candidates?.visibleCount
            }
            difference={
              snapshotTo.candidates.count -
              snapshotTo.candidates.visibleCount -
              (snapshotFrom.candidates.count -
                snapshotFrom.candidates.visibleCount)
            }
            icon={<EyeOffIcon className="h-4 w-4" />}
            description="Candidates not visible to recruiters"
          />
        </div>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {topViewedCandidates.length > 0 && (
            <div className="w-full">
              <TopListChart
                title="Top 5 viewed candidates"
                description="Candidates with the most profile views"
                data={topViewedCandidates}
                unit="views"
                limit={5}
                showRank={true}
              />
            </div>
          )}
          {topContactedCandidates.length > 0 && (
            <div className="w-full">
              <TopListChart
                title="Top 5 contacted candidates"
                description="Candidates with the most contacts from recruiters"
                data={topContactedCandidates}
                unit="contacts"
                limit={5}
                showRank={true}
              />
            </div>
          )}
        </div>
      </>
    );
  }
}
