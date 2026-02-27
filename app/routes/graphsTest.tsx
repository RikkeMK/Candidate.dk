"use client";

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

import { Types } from "mongoose";

import { PieChartCom } from "app/components/ui/charts/pie-chart";
import { BarChartCom } from "app/components/ui/charts/bar-chart";
import { AreaChartStackedCom } from "app/components/ui/charts/area-chart-staked";
import { BarChartHzCom } from "app/components/ui/charts/bar-chart-label";
import { AreaChartLinear } from "app/components/ui/charts/area-chart-linear";
import { BarChartStacked } from "app/components/ui/charts/bar-chart-stacked";
import { TopListChart } from "app/components/ui/charts/top10";

import { Card, CardContent } from "app/components/ui/card";

// --- MOCK DATA (ENGLISH) ---
const userActivityData = [
    { month: "January", recruiter: 8, candidate: 12 },
    { month: "February", recruiter: 10, candidate: 15 },
    { month: "March", recruiter: 14, candidate: 18 },
    { month: "April", recruiter: 8, candidate: 15 },
    { month: "May", recruiter: 15, candidate: 10 },
    { month: "June", recruiter: 2, candidate: 10 },
];

const educationDistribution = [
    { name: "Multimedia Design", count: 40 },
    { name: "Web Development", count: 25 },
    { name: "Digital Concept", count: 18 },
];

const visibilityPerMonth = [
    { month: "January", Visible: 20, Hidden: 5 },
    { month: "February", Visible: 24, Hidden: 3 },
    { month: "March", Visible: 30, Hidden: 2 },
    { month: "April", Visible: 28, Hidden: 4 },
    { month: "May", Visible: 22, Hidden: 6 },
    { month: "June", Visible: 18, Hidden: 7 },
];

const internshipStatusData = [
    { education: "Multimedia Design", inInternship: 2, notInInternship: 12 },
    { education: "Web Development", inInternship: 10, notInInternship: 10 },
    { education: "Digital Concept", inInternship: 5, notInInternship: 15 },
];

const internshipSources = [
    { channel: "Candidate.dk", count: 35 },
    { channel: "Application", count: 28 },
    { channel: "Network", count: 17 },
    { channel: "Other", count: 9 },
];

const randomObjectId = (): string => {
    return new Types.ObjectId().toString();
}

const top10Candidates = [
    { id: randomObjectId(), label: "Fatima K.", value: 72 },
    { id: randomObjectId(), label: "Jonas M.", value: 65 },
    { id: randomObjectId(), label: "Lukas H.", value: 60 },
    { id: randomObjectId(), label: "Amina B.", value: 57 },
    { id: randomObjectId(), label: "Sebastian J.", value: 54 },
    { id: randomObjectId(), label: "Clara T.", value: 51 },
    { id: randomObjectId(), label: "Mads F.", value: 48 },
    { id: randomObjectId(), label: "Emilie R.", value: 45 },
    { id: randomObjectId(), label: "Noah L.", value: 41 },
    { id: randomObjectId(), label: "Laura W.", value: 39 },
];

const topSearchTerms = [
    { id: randomObjectId(), label: "React", value: 120 },
    { id: randomObjectId(), label: "UX", value: 110 },
    { id: randomObjectId(), label: "Figma", value: 102 },
    { id: randomObjectId(), label: "JavaScript", value: 98 },
    { id: randomObjectId(), label: "Frontend", value: 92 },
    { id: randomObjectId(), label: "Webflow", value: 85 },
    { id: randomObjectId(), label: "Design", value: 80 },
    { id: randomObjectId(), label: "TypeScript", value: 76 },
    { id: randomObjectId(), label: "Illustrator", value: 70 },
    { id: randomObjectId(), label: "HTML/CSS", value: 67 },
];

const topSkillsTerms = [
    { id: randomObjectId(), label: "React", value: 120 },
    { id: randomObjectId(), label: "UX", value: 110 },
    { id: randomObjectId(), label: "Figma", value: 102 },
    { id: randomObjectId(), label: "JavaScript", value: 98 },
    { id: randomObjectId(), label: "Frontend", value: 92 },
    { id: randomObjectId(), label: "Webflow", value: 85 },
    { id: randomObjectId(), label: "Design", value: 80 },
    { id: randomObjectId(), label: "TypeScript", value: 76 },
    { id: randomObjectId(), label: "Illustrator", value: 70 },
    { id: randomObjectId(), label: "HTML/CSS", value: 67 },
];

const chartConfig = {
    // User roles
    recruiter: { label: "Recruiter", color: "#0ea5e9" }, // blå-grøn
    candidate: { label: "Candidate", color: "#6366f1" }, // lilla

    // Visibility
    Visible: { label: "Visible", color: "#10b981" }, // grøn
    Hidden: { label: "Hidden", color: "#ef4444" }, // rød

    // Internship status
    inInternship: { label: "In Internship", color: "#10b981" }, // grøn
    notInInternship: { label: "Not in Internship", color: "#f43f5e" }, // rød

    // Education
    "Multimedia Design": { label: "Multimedia Design", color: "#6366f1" },
    "Web Development": { label: "Web Development", color: "#3b82f6" },
    "Digital Concept": { label: "Digital Concept", color: "#f59e0b" },

    // Internship sources
    "Candidate.dk": { label: "Candidate.dk", color: "#10b981" }, // grøn
    Application: { label: "Application", color: "#3b82f6" }, // blå
    Network: { label: "Network", color: "#6366f1" }, // lilla
    Other: { label: "Other", color: "#f87171" }, // lys rød

    // Generic
    count: { label: "Internship Count", color: "#10b981" },
    label: { color: "hsl(var(--background))" },
};

export default function Dashboard() {
    const totalActiveUsers = userActivityData.reduce(
        (sum, row) => sum + row.recruiter + row.candidate,
        0,
    );

    return (
        <>
            <main className="grid grid-cols-3 gap-4 p-4">
                <PieChartCom
                    data={educationDistribution}
                    config={chartConfig}
                    dataKey="count"
                    nameKey="name"
                    title="Education Distribution"
                    description="Distribution of candidate educations"
                    unit="Candidates"
                />

                <AreaChartStackedCom
                    data={userActivityData}
                    config={chartConfig}
                    xKey="month"
                    yKeys={["recruiter", "candidate"]}
                    title="User Activity by Role"
                    description="Active recruiters and candidates"
                />

                <BarChartCom
                    data={visibilityPerMonth}
                    config={chartConfig}
                    xKey="month"
                    yKeys={["Visible", "Hidden"]}
                    title="Visibility Over Time"
                    description="Profiles marked as visible or hidden per month"
                />

                <BarChartStacked
                    data={internshipStatusData}
                    config={chartConfig}
                    xKey="education"
                    yKeys={["notInInternship", "inInternship"]}
                    title="Internship Status by Education"
                    description="Number of students in and not in internship per education"
                />

                <BarChartHzCom
                    data={internshipSources}
                    config={chartConfig}
                    xKey="channel"
                    yKey="count"
                    title="Internship Sources"
                    description="How candidates found their internships"
                />
                <TopListChart
                    data={top10Candidates}
                    title="Top 10 Candidates"
                    description="Ranked by profile views"
                    unit="views"
                />

                <TopListChart
                    data={topSearchTerms}
                    title="Top 10 Search Terms"
                    description="Ranked by profile views"
                    unit="used"
                />
                <TopListChart
                    data={topSkillsTerms}
                    title="Top 10 Skills"
                    description="Ranked by profile views"
                    unit="used"
                />
            </main>
        </>
    );
}
