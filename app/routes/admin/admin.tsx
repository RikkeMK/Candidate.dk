import type { MetaArgs } from "react-router";
import type { Route } from "../+types/home";
import { verifyAdmin } from "~/services/auth.server";
import type { ChartConfig } from "~/components/ui/chart";
import {
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
  ChartTooltip,
  ChartTooltipContent,
} from "~/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis } from "recharts";
import Candidate from "~/db/models/Candidate";
import Education from "~/db/models/Education";
import Recruiter from "~/db/models/Recruiter";
import { StatCard } from "~/components/admin/StatCard";
import {
  UsersIcon,
  EyeIcon,
  EyeOffIcon,
  BriefcaseIcon,
  GraduationCapIcon,
  BuildingIcon,
} from "lucide-react";

// Define the specific props type for this component
interface AdminComponentProps {
  loaderData: {
    totalCandidates: number;
    publicCandidates: number;
    privateCandidates: number;
    educationStats: {
      _id: string;
      title: string;
      count: number;
    }[];
    internshipCandidates: number;
    partTimeCandidates: number;
    fullTimeCandidates: number;
    totalCompanies: number;
  };
}

export function meta({}: MetaArgs) {
  return [
    { title: "Dashboard | Admin" },
    { name: "description", content: "Admin Dashboard Page" },
  ];
}

export async function loader({ request }: Route.LoaderArgs) {
  await verifyAdmin(request);

  // Fetch candidate statistics
  const totalCandidates = await Candidate.countDocuments();
  const publicCandidates = await Candidate.countDocuments({ visible: true });
  const privateCandidates = await Candidate.countDocuments({ visible: false });

  // Fetch education statistics
  const educationStats = await Candidate.aggregate([
    {
      $lookup: {
        from: "educations",
        localField: "educationId",
        foreignField: "_id",
        as: "education",
      },
    },
    {
      $unwind: "$education",
    },
    {
      $group: {
        _id: "$educationId",
        title: { $first: "$education.title" },
        count: { $sum: 1 },
      },
    },
    {
      $sort: { count: -1 },
    },
  ]);

  // Fetch job preference statistics
  const internshipCandidates = await Candidate.countDocuments({
    "internship.searching": true,
  });
  const partTimeCandidates = await Candidate.countDocuments({
    "partTime.searching": true,
  });
  const fullTimeCandidates = await Candidate.countDocuments({
    "fullTime.searching": true,
  });

  // Fetch company statistics
  const totalCompanies = await Recruiter.countDocuments();

  return {
    totalCandidates,
    publicCandidates,
    privateCandidates,
    educationStats,
    internshipCandidates,
    partTimeCandidates,
    fullTimeCandidates,
    totalCompanies,
  };
}

const chartData = [
  { month: "January", desktop: 186, mobile: 80 },
  { month: "February", desktop: 305, mobile: 200 },
  { month: "March", desktop: 237, mobile: 120 },
  { month: "April", desktop: 73, mobile: 190 },
  { month: "May", desktop: 209, mobile: 130 },
  { month: "June", desktop: 214, mobile: 140 },
];

const chartConfig = {
  desktop: {
    label: "Desktop",
    color: "#2563eb",
  },
  mobile: {
    label: "Mobile",
    color: "#60a5fa",
  },
} satisfies ChartConfig;

export default function Admin({ loaderData }: AdminComponentProps) {
  const {
    totalCandidates,
    publicCandidates,
    privateCandidates,
    educationStats,
    internshipCandidates,
    partTimeCandidates,
    fullTimeCandidates,
    totalCompanies,
  } = loaderData;

  return (
    <div className="p-6">
      <h1 className="text-3xl font-bold">Admin dashboard</h1>
      <p className="my-4">
        Welcome to the admin dashboard. Here you can find an overview of the
        platform's statistics.
      </p>
      {/* Candidate Statistics */}
      <h2 className="mb-3 text-xl font-bold">Candidates</h2>
      <div className="mb-6 grid gap-4 md:grid-cols-3">
        <StatCard
          title="Candidate profiles"
          value={totalCandidates}
          icon={<UsersIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Visible profiles"
          value={publicCandidates}
          icon={<EyeIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Hidden profiles"
          value={privateCandidates}
          icon={<EyeOffIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for internships"
          value={internshipCandidates}
          icon={<GraduationCapIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for part-time jobs"
          value={partTimeCandidates}
          icon={<BriefcaseIcon className="h-4 w-4" />}
        />
        <StatCard
          title="Searching for full-time jobs"
          value={fullTimeCandidates}
          icon={<BriefcaseIcon className="h-4 w-4" />}
        />
      </div>

      <div className="mb-6 grid gap-4 md:grid-cols-3">
        {educationStats.map((education) => (
          <StatCard
            key={education._id}
            title={`Studying ${education.title}`}
            value={education.count}
            icon={<GraduationCapIcon className="h-4 w-4" />}
          />
        ))}
      </div>

      {/* Company Statistics */}
      <h2 className="mb-3 text-xl font-bold">Companies</h2>
      <div className="mb-6 grid gap-4 md:grid-cols-1">
        <StatCard
          title="Total Companies"
          value={totalCompanies}
          icon={<BuildingIcon className="h-4 w-4" />}
        />
      </div>

      {/* Job Preference Statistics */}

      <h2 className="mb-3 text-xl font-bold">Visitor Statistics</h2>
      <ChartContainer config={chartConfig} className="h-[200px] w-full">
        <BarChart accessibilityLayer data={chartData}>
          <CartesianGrid vertical={false} />
          <XAxis
            dataKey="month"
            tickLine={false}
            tickMargin={10}
            axisLine={false}
            tickFormatter={(value) => value.slice(0, 3)}
          />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="desktop" fill="var(--color-desktop)" radius={4} />
          <Bar dataKey="mobile" fill="var(--color-mobile)" radius={4} />
        </BarChart>
      </ChartContainer>
    </div>
  );
}
