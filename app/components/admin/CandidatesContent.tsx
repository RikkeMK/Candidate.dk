import { StatCard } from "~/components/admin/StatCard";
import { GraduationCapIcon, BriefcaseIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";
import { BarChartHorizontal } from "../ui/charts/bar-chart-horizontal";
import Paragraph from "../typography/Paragraph";
import type { SnapshotType } from "~/db/models/Snapshots";
interface CandidatesContentProps {
  snapshotTo: SnapshotType;
  snapshotFrom: SnapshotType;
  educationStats: Array<{
    _id: string;
    title: string;
    count: number;
  }>;
  contactedEducations: Array<{
    channel: string;
    count: number;
  }>;
}

export function CandidatesContent({
  snapshotFrom,
  snapshotTo,
  educationStats,
  contactedEducations,
}: CandidatesContentProps) {
  const chartConfig = {
    count: { label: "Contacted count", color: "#242887" },
  };

  // Create a map of education names to contact counts
  const contactCountMap = new Map();
  contactedEducations.forEach((item) => {
    contactCountMap.set(item.channel, item.count);
  });

  // Create education data with all educations
  // or 0 if no contacts for that education
  const contactedEducationsData = educationStats.map((education) => {
    return {
      channel: education.title,
      count: contactCountMap.get(education.title) || 0,
    };
  });

  return (
    <>
      <Heading2 className="mb-4">Candidate details</Heading2>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {snapshotFrom.candidates &&
          snapshotTo.candidates &&
          snapshotFrom.recruiters &&
          snapshotTo.recruiters && (
            <>
              <StatCard
                title="Searching for internships"
                value={snapshotTo.candidates.wantInternship}
                difference={
                  snapshotTo.candidates.wantInternship -
                  snapshotFrom.candidates.wantInternship
                }
                icon={<GraduationCapIcon className="h-4 w-4" />}
              />
              <StatCard
                title="Searching for part-time jobs"
                value={snapshotTo.candidates.wantPartTime}
                difference={
                  snapshotTo.candidates.wantPartTime -
                  snapshotFrom.candidates.wantPartTime
                }
                icon={<BriefcaseIcon className="h-4 w-4" />}
              />
              <StatCard
                title="Searching for full-time jobs"
                value={snapshotTo.candidates.wantFullTime}
                difference={
                  snapshotTo.candidates.wantFullTime -
                  snapshotFrom.candidates.wantFullTime
                }
                icon={<BriefcaseIcon className="h-4 w-4" />}
              />
            </>
          )}
      </div>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-4">
        {educationStats.map((education) => (
          <StatCard
            key={education._id}
            title={`Studying ${education.title}`}
            value={education.count}
            icon={<GraduationCapIcon className="h-4 w-4" />}
          />
        ))}
        {/* {snapshotTo.educations.map((edu) => (
          <StatCard title={edu} />
        ))} */}
      </div>
      <section className="col-span-2 mt-4 grid grid-cols-2 gap-4">
        <Heading2 className="col-span-2">
          What caught the recruiters’ attention?
        </Heading2>
        <Paragraph className="text-muted-foreground col-span-2">
          Candidates they contacted — their education, how complete their
          profiles were, and the details that mattered most
        </Paragraph>
        <div className="col-span-2 md:col-span-1">
          <BarChartHorizontal
            data={contactedEducationsData}
            config={chartConfig}
            xKey="channel"
            yKey="count"
            description="Distribution of educations among candidates contacted by recruiters"
            title="Most contacted educations"
          />
        </div>
      </section>
    </>
  );
}
