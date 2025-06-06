import { StatCard } from "~/components/admin/StatCard";
import { GraduationCapIcon, BriefcaseIcon } from "lucide-react";
import Heading2 from "../typography/Heading2";
import { CompletionCorrelationChart } from "../ui/charts/completion-correlation-chart";
import { BarChartHorizontal } from "../ui/charts/bar-chart-horizontal";
import Paragraph from "../typography/Paragraph";
import { ProfileFillChart } from "../ui/charts/profile-fill-chart";

interface CompletionRateData {
  _id: string;
  averageContacts: number;
  candidateCount: number;
}

import type { SnapshotType } from "~/db/models/Snapshots";
import { BarChartStacked } from "../ui/charts/bar-chart-stacked";
interface CandidatesContentProps {
  snapshotTo: SnapshotType;
  snapshotFrom: SnapshotType;
  reasonStats: Array<{
    _id: string;
    reason: string;
    count: number;
  }>;
  educationStats: Array<{
    _id: string;
    title: string;
    count: number;
  }>;
  contactedEducations?: Array<{ channel: string; count: number }>;
  contactRateByCompletionLevel: CompletionRateData[];
  profileFillStats: Array<{ section: string; percentage: number }>;
  jobPreferencesByEducation: Array<{
    _id: string;
    educationTitle: string;
    wantInternship: number;
    wantPartTime: number;
    wantFullTime: number;
    totalCandidates: number;
  }>;
}

export function CandidatesContent({
  snapshotFrom,
  snapshotTo,
  educationStats,
  reasonStats,
  jobPreferencesByEducation,
  contactedEducations = [],
  contactRateByCompletionLevel,
  profileFillStats = [],
}: CandidatesContentProps) {
  function convertData(array: Array<any>) {
    return array.map((item) => ({
      // Use the key as the title
      title: Object.keys(item)[0],
      // The value is the count
      count: item[Object.keys(item)[0]],
    }));
  }

  const eduFrom = convertData(snapshotFrom.educations);
  const eduTo = convertData(snapshotTo.educations);
  const chartConfig = {
    //completion correlation chart
    average: { label: "Contacts", color: "var(--chart-1)" },

    //profile fill chart
    percentage: { label: "Completion % ", color: "var(--chart-1)" },

    //reason stats chart
    reason: { color: "hsl(var(--background))" },
    count: { label: "Count", color: "var(--chart-1)" },

    wantInternship: { label: "Internship", color: "var(--chart-1)" },
    wantPartTime: { label: "Part-time", color: "var(--chart-2)" },
    wantFullTime: { label: "Full-time", color: "var(--chart-3)" },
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
  // Define the buckets we want to display
  const buckets = ["0-25%", "26-50%", "51-75%", "76-100%"];

  // Create a lookup map to check if we have data for a specific bucket
  const dataMap = new Map(
    contactRateByCompletionLevel.map((item) => [item._id, item]),
  );

  // If we have real data for a bucket, use it; otherwise show zeros
  const completionData = buckets.map((bucket) => {
    const existingData = dataMap.get(bucket);
    return (
      existingData || {
        _id: bucket,
        averageContacts: 0,
        candidateCount: 0,
      }
    );
  });

  // Create fallback data for reasonStats to ensure all categories are shown
  const allReasons = ["Candidate.dk", "Elsewhere"];
  const reasonCountMap = new Map();
  reasonStats.forEach((item) => {
    reasonCountMap.set(item.reason, item.count);
  });

  const reasonStatsData = allReasons.map((reason) => ({
    reason,
    count: reasonCountMap.get(reason) || 0,
  }));

  // Placeholders for profile fill stats
  const expectedSections = [
    "Image",
    "Attachments",
    "Video",
    "Portfolio",
    "Projects",
    "Timeline",
    "Prompts",
  ];

  // Create a lookup map to check if we have data for the sections
  const sectionMap = new Map(
    profileFillStats.map((item) => [item.section, item.percentage]),
  );

  // Ensure all sections appear in the chart, using real data or zeros
  const profileFillData = expectedSections
    .map((section) => ({
      section: section,
      percentage: sectionMap.get(section) || 0,
    }))
    .sort((a, b) => b.percentage - a.percentage); // Sort by highest percentage first

  // Create fallback data for jobPreferencesByEducation to ensure all categories are shown
  const jobPreferencesByEducationMap = new Map();
  jobPreferencesByEducation.forEach((item) => {
    jobPreferencesByEducationMap.set(item.educationTitle, item);
  });

  // Use education stats to ensure all educations are included
  const jobPreferencesByEducationData = educationStats.map((education) => {
    const existingData = jobPreferencesByEducationMap.get(education.title);
    return (
      existingData || {
        _id: education._id,
        educationTitle: education.title,
        wantInternship: 0,
        wantPartTime: 0,
        wantFullTime: 0,
        totalCandidates: 0,
      }
    );
  });
  return (
    <>
      <Heading2 className="mb-4">Candidate details</Heading2>
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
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
      <div className="mb-6 grid grid-cols-2 gap-4 md:grid-cols-3">
        {eduTo.map((edu) => (
          <StatCard
            title={`Studying ${edu.title}`}
            value={edu.count}
            difference={
              edu.count -
              (eduFrom.find((item) => item.title == edu.title).count | 0)
            }
            icon={<GraduationCapIcon className="h-4 w-4" />}
          />
        ))}
      </div>

      <section className="col-span-2 mt-4 grid grid-cols-2 gap-4">
        <Heading2 className="col-span-2">
          Where did candidates find their internship?
        </Heading2>
        <Paragraph className="text-muted-foreground col-span-2">
          How candidates found their internships, based on the data provided by
          them.
        </Paragraph>
        <div className="col-span-2 md:col-span-1">
          <BarChartHorizontal
            data={reasonStatsData}
            config={chartConfig}
            xKey="reason"
            yKey="count"
            title="Internship sources"
            description="Distribution of internship sources among candidates"
          />
        </div>
      </section>

      <section className="col-span-2 mt-4 grid grid-cols-2 gap-4">
        <Heading2 className="col-span-2">
          What are candidates’ job preferences?
        </Heading2>
        <Paragraph className="text-muted-foreground col-span-2">
          Candidates’ preferences for internships, part-time, and full-time
          jobs, based on their education.
        </Paragraph>
        <div className="col-span-2 md:col-span-1">
          <BarChartStacked
            data={jobPreferencesByEducationData}
            config={chartConfig}
            xKey="educationTitle"
            yKeys={["wantInternship", "wantPartTime", "wantFullTime"]}
            title="Job preferences by education"
            description="Total number of candidates from different educations that want internships, part-time, and full-time jobs"
          />
        </div>
      </section>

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
            description="Distribution of educations among candidates that were contacted by recruiters"
            title="Most contacted educations"
          />
        </div>
        <div className="col-span-2 md:col-span-1">
          <CompletionCorrelationChart
            completenessData={completionData}
            config={chartConfig}
            title="Contact rate based on profile completion"
            description="How many candidates were contacted based on their profile completion level"
            xKey="bucket"
            yKey="average"
            xKeyLabel="Profile completion percentage"
            yKeyLabel="Average contact count"
          />
        </div>
        <div className="col-span-2">
          <ProfileFillChart
            data={profileFillData}
            config={chartConfig}
            yKey="percentage"
            xKey="section"
            xAxisLabel="Profile section"
            yAxisLabel="Completion percentage"
            title="Profile sections filled by contacted candidates"
            description="Shows the percentage of candidates that had the section filled at the time of recruiter contact."
          />
        </div>
      </section>
    </>
  );
}
