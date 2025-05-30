import { StatCard } from "~/components/admin/StatCard";
import { Users2Icon, EyeIcon, EyeOffIcon, BuildingIcon } from "lucide-react";


interface OverviewContentProps {
  totalCandidates: number;
  publicCandidates: number;
  privateCandidates: number;
  totalCompanies: number;
}

export function OverviewContent({
  totalCandidates,
  publicCandidates,
  privateCandidates,
  totalCompanies,

}: OverviewContentProps) {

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
    
      </div>
    </>
  );
}
