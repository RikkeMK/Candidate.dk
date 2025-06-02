import { StatCard } from "~/components/admin/StatCard";
import { BuildingIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";

interface RecruitersContentProps {
  totalCompanies: number;
  prev: number;
}

export function RecruitersContent({
  totalCompanies,
  prev,
}: RecruitersContentProps) {
  return (
    <>
      <Heading2 className="mb-4 font-bold">Recruiter details</Heading2>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Company profiles"
          value={totalCompanies}
          difference={totalCompanies - prev}
          icon={<BuildingIcon className="h-4 w-4" />}
        />
      </div>
    </>
  );
}
