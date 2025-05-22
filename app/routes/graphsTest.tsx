import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
  ChartLegend,
  ChartLegendContent,
} from "app/components/ui/chart";

import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import { PieChartCom } from "app/components/ui/charts/pie-chart";
import { BarChartCom } from "app/components/ui/charts/bar-chart";
import { AreaChartStackedCom } from "app/components/ui/charts/area-chart-staked";
import { BarChartHzCom } from "app/components/ui/charts/bar-chart-label";

import { Card, CardContent } from "app/components/ui/card";

// --- MOCK DATA ---
const userActivityData = [
  { uge: "Uge 16", recruiter: 12, candidate: 20 },
  { uge: "Uge 17", recruiter: 15, candidate: 23 },
  { uge: "Uge 18", recruiter: 10, candidate: 18 },
  { uge: "Uge 19", recruiter: 18, candidate: 26 },
  { uge: "Uge 20", recruiter: 22, candidate: 31 },
  { uge: "Uge 21", recruiter: 25, candidate: 28 },
];

const visibilityData = [
  { status: "Synlig", antal: 68 },
  { status: "Skjult", antal: 12 },
];

const praktikStatusData = [
  { uddannelse: "Webudvikling", iPraktik: 15, ikkeIPraktik: 10 },
  { uddannelse: "Multimediedesign", iPraktik: 22, ikkeIPraktik: 5 },
  { uddannelse: "Digital Koncept", iPraktik: 8, ikkeIPraktik: 6 },
];

const uddannelsesFordeling = [
  { navn: "Multimediedesign", antal: 40 },
  { navn: "Webudvikling", antal: 25 },
  { navn: "Digital Koncept", antal: 18 },
];

const top10Kandidater = [
  { navn: "Fatima K.", visninger: 72 },
  { navn: "Jonas M.", visninger: 65 },
  { navn: "Lukas H.", visninger: 60 },
  { navn: "Amina B.", visninger: 57 },
  { navn: "Sebastian J.", visninger: 54 },
  { navn: "Clara T.", visninger: 51 },
  { navn: "Mads F.", visninger: 48 },
  { navn: "Emilie R.", visninger: 45 },
  { navn: "Noah L.", visninger: 41 },
  { navn: "Laura W.", visninger: 39 },
];

const populæreSøgeord = [
  "React",
  "UX",
  "Figma",
  "JavaScript",
  "Frontend",
  "Webflow",
  "Design",
  "TypeScript",
  "Illustrator",
  "HTML/CSS",
];

const populæreSkills = [
  "Teamwork",
  "JavaScript",
  "React",
  "Photoshop",
  "Accessibility",
  "Figma",
  "Node.js",
  "Tailwind",
  "Next.js",
  "Kommunikation",
];

const praktikFund = [
  { kanal: "Candidate.dk", antal: 35 },
  { kanal: "Ansøgning", antal: 28 },
  { kanal: "Andet", antal: 9 },
];

const chartConfig = {
  recruiter: { label: "Recruiter", color: "#f59e0b" },
  candidate: { label: "Candidate", color: "#10b981" },
  Synlig: { label: "Synlig", color: "#3b82f6" },
  Skjult: { label: "Skjult", color: "#ef4444" },
  "I Praktik": { label: "I Praktik", color: "#10b981" },
  "Ikke i Praktik": { label: "Ikke i Praktik", color: "#f87171" },
  Multimediedesign: { label: "Multimediedesign", color: "#6366f1" },
  Webudvikling: { label: "Webudvikling", color: "#3b82f6" },
  "Digital Koncept": { label: "Digital Koncept", color: "#f59e0b" },
  "Candidate.dk": { label: "Candidate.dk", color: "#10b981" },
  Ansøgning: { label: "Ansøgning", color: "#6366f1" },
  Andet: { label: "Andet", color: "#f43f5e" },
};

export default function Dashboard() {
  const totalActiveUsers = userActivityData.reduce(
    (sum, row) => sum + row.recruiter + row.candidate,
    0,
  );
  const totalInPraktik = praktikStatusData.reduce(
    (sum, row) => sum + row.iPraktik,
    0,
  );
  const totalViews = top10Kandidater.reduce(
    (sum, row) => sum + row.visninger,
    0,
  );

  return (
    <>
      <main className="flex flex-col gap-4 p-4">
        <PieChartCom />
        <BarChartCom />
        <AreaChartStackedCom />
        <BarChartHzCom />
      </main>
    </>
  );
}
