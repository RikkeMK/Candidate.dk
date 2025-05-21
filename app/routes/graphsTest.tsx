// Dashboard.tsx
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

const lineData = [
  { name: "Januar", salg: 400 },
  { name: "Februar", salg: 300 },
  { name: "Marts", salg: 500 },
];

const barData = [
  { måned: "Januar", omsætning: 12000, udgifter: 8000 },
  { måned: "Februar", omsætning: 15000, udgifter: 9500 },
  { måned: "Marts", omsætning: 17000, udgifter: 11000 },
];

const pieData = [
  { kategori: "Salg", værdi: 45000 },
  { kategori: "Marketing", værdi: 15000 },
  { kategori: "Support", værdi: 8000 },
];

const chartConfig = {
  salg: { label: "Salg", color: "#3b82f6" },
  omsætning: { label: "Omsætning", color: "#10b981" },
  udgifter: { label: "Udgifter", color: "#ef4444" },
  Salg: { label: "Salg", color: "#3b82f6" },
  Marketing: { label: "Marketing", color: "#f59e0b" },
  Support: { label: "Support", color: "#6366f1" },
};

export default function Dashboard() {
  return (
    <div className="grid gap-8 p-8 md:grid-cols-2 lg:grid-cols-3">
      {/* Line Chart */}
      <ChartContainer config={chartConfig}>
        <LineChart data={lineData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Line
            type="monotone"
            dataKey="salg"
            stroke="var(--color-salg)"
            strokeWidth={2}
            dot
          />
        </LineChart>
      </ChartContainer>

      {/* Bar Chart */}
      <ChartContainer config={chartConfig}>
        <BarChart data={barData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="måned" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Bar dataKey="omsætning" fill="var(--color-omsætning)" />
          <Bar dataKey="udgifter" fill="var(--color-udgifter)" />
        </BarChart>
      </ChartContainer>

      {/* Pie Chart */}
      <ChartContainer config={chartConfig}>
        <PieChart>
          <ChartTooltip content={<ChartTooltipContent nameKey="kategori" />} />
          <ChartLegend content={<ChartLegendContent nameKey="kategori" />} />
          <Pie
            data={pieData}
            dataKey="værdi"
            nameKey="kategori"
            cx="50%"
            cy="50%"
            outerRadius={80}
          >
            {pieData.map((entry, index) => (
              <Cell
                key={`cell-${index}`}
                fill={`var(--color-${entry.kategori})`}
              />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>
    </div>
  );
}
