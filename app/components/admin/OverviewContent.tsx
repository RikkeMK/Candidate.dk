import { StatCard } from "~/components/admin/StatCard";
import { Users2Icon, EyeIcon, EyeOffIcon, BuildingIcon } from "lucide-react";
import type { SnapshotType } from "~/db/models/Snapshots";
import { AreaChartStackedCom } from "../ui/charts/area-chart-staked";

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
    activeCount: snp.candidates?.activeCount + snp.recruiters?.activeCount,
    date: snp.time.toLocaleDateString("en-GB", {
      day: "numeric",
      month: "numeric",
      year: "numeric",
    }),
  }));

  const chartConfig = {
    activeCount: {
      label: "Active Candidates ",
      color: "var(--blue)",
    },
    totalCount: {
      label: "Total Candidates",
      color: "var(--chart-2)",
    },
  };

  const weirdKeys = ["activeCount"];

  console.log(chartData);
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
          <AreaChartStackedCom
            data={chartData}
            xKey="date"
            yKeys={weirdKeys}
            config={chartConfig}
          ></AreaChartStackedCom>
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
