import { StatCard } from "~/components/admin/StatCard";
import { Users2Icon, EyeIcon, EyeOffIcon, BuildingIcon } from "lucide-react";
import type { SnapshotType } from "~/db/models/Snapshots";
import { AreaChartStackedCom } from "../ui/charts/area-chart-staked";
import { AreaChartStackedWide } from "../ui/charts/area-chart-stacked2";

interface OverviewContentProps {
  snapshotTo: SnapshotType;
  snapshotFrom: SnapshotType;
  snapshots: Array<SnapshotType>;
}

export function OverviewContent({
  snapshotTo,
  snapshotFrom,
  snapshots,
}: OverviewContentProps) {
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
            title="Total Active Users"
            description={`Showing active users from ${snapshotFrom.time.toDateString()} to ${snapshotTo.time.toDateString()}`}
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
              snapshotFrom.candidates.visibleCount -
              (snapshotFrom.candidates.count -
                snapshotFrom.candidates.visibleCount)
            }
            icon={<EyeOffIcon className="h-4 w-4" />}
            description="Candidates not visible to recruiters"
          />
        </div>
      </>
    );
  }
}
