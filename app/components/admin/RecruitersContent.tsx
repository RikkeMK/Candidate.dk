import { StatCard } from "~/components/admin/StatCard";
import { BuildingIcon } from "lucide-react";

interface RecruitersContentProps {
  totalCompanies: number;
}

export function RecruitersContent({
  totalCompanies,
}: RecruitersContentProps) {
  return (
    <>
      <h2 className="mb-4 font-bold">Recruiter details</h2>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Company profiles"
          value={totalCompanies}
          icon={<BuildingIcon className="h-4 w-4" />}
        />
      </div>
    </>
  );
}
