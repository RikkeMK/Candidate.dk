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
import { StatCard } from "~/components/ui/stat-card";
import { UsersIcon, EyeIcon, EyeOffIcon } from "lucide-react";

// Define the specific props type for this component
interface AdminComponentProps {
  loaderData: {
    totalCandidates: number;
    publicCandidates: number;
    privateCandidates: number;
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

  return {
    totalCandidates,
    publicCandidates,
    privateCandidates,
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
  const {totalCandidates, publicCandidates, privateCandidates} = loaderData;
  
  return (
    <div className="p-6">
      <h1 className="mb-4 text-2xl font-bold text-gray-800">Admin Dashboard</h1>
      
      <div className="grid gap-4 md:grid-cols-3 mb-6">
        <StatCard 
          title="Total Candidates" 
          value={totalCandidates} 
          description="All registered candidates"
          icon={<UsersIcon className="h-4 w-4" />}
        />
        <StatCard 
          title="Public Profiles" 
          value={publicCandidates} 
          description="Candidates with visible profiles"
          icon={<EyeIcon className="h-4 w-4" />}
        />
        <StatCard 
          title="Private Profiles" 
          value={privateCandidates} 
          description="Candidates with hidden profiles"
          icon={<EyeOffIcon className="h-4 w-4" />}
        />
      </div>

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
