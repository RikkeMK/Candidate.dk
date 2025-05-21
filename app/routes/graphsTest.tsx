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
  AreaChart,
  Area,
  RadarChart,
  Radar,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  RadialBarChart,
  RadialBar,
  ComposedChart,
  ScatterChart,
  Scatter,
  ZAxis,
  Tooltip,
  Legend,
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

const areaData = [
  { måned: "Jan", trafik: 200, mobil: 120 },
  { måned: "Feb", trafik: 300, mobil: 180 },
  { måned: "Mar", trafik: 250, mobil: 160 },
];

const radarData = [
  { emne: "UX", score: 120 },
  { emne: "UI", score: 98 },
  { emne: "Performance", score: 86 },
  { emne: "Accessibility", score: 99 },
  { emne: "SEO", score: 85 },
];

const radialBarData = [
  { name: "Mål 1", uv: 31 },
  { name: "Mål 2", uv: 78 },
  { name: "Mål 3", uv: 45 },
];

const composedData = [
  { name: "Uge 1", salg: 400, omkostninger: 240, total: 240 },
  { name: "Uge 2", salg: 300, omkostninger: 139, total: 221 },
  { name: "Uge 3", salg: 200, omkostninger: 980, total: 229 },
];

const scatterData = [
  { x: 100, y: 200, z: 200 },
  { x: 120, y: 100, z: 260 },
  { x: 170, y: 300, z: 400 },
];

const chartConfig = {
  salg: { label: "Salg", color: "#3b82f6" },
  omsætning: { label: "Omsætning", color: "#10b981" },
  udgifter: { label: "Udgifter", color: "#ef4444" },
  trafik: { label: "Trafik", color: "#6366f1" },
  mobil: { label: "Mobil", color: "#06b6d4" },
  score: { label: "Score", color: "#f59e0b" },
  total: { label: "Total", color: "#a855f7" },
  Salg: { label: "Salg", color: "#3b82f6" },
  Marketing: { label: "Marketing", color: "#f59e0b" },
  Support: { label: "Support", color: "#6366f1" },
};

export default function Dashboard() {
  return (
    <main className="grid gap-8 p-8 md:grid-cols-2 lg:grid-cols-3">
      {/* Line Chart */}
      <ChartContainer config={chartConfig}>
        <LineChart data={lineData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Line type="monotone" dataKey="salg" stroke="var(--color-salg)" />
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
              <Cell key={index} fill={`var(--color-${entry.kategori})`} />
            ))}
          </Pie>
        </PieChart>
      </ChartContainer>

      {/* Area Chart */}
      <ChartContainer config={chartConfig}>
        <AreaChart data={areaData}>
          <XAxis dataKey="måned" />
          <YAxis />
          <CartesianGrid strokeDasharray="3 3" />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Area
            type="monotone"
            dataKey="trafik"
            stroke="var(--color-trafik)"
            fill="var(--color-trafik)"
          />
          <Area
            type="monotone"
            dataKey="mobil"
            stroke="var(--color-mobil)"
            fill="var(--color-mobil)"
          />
        </AreaChart>
      </ChartContainer>

      {/* Radar Chart */}
      <ChartContainer config={chartConfig}>
        <RadarChart data={radarData}>
          <PolarGrid />
          <PolarAngleAxis dataKey="emne" />
          <PolarRadiusAxis />
          <Radar
            dataKey="score"
            stroke="var(--color-score)"
            fill="var(--color-score)"
            fillOpacity={0.6}
          />
          <ChartLegend content={<ChartLegendContent nameKey="emne" />} />
        </RadarChart>
      </ChartContainer>

      {/* RadialBar Chart */}
      <ChartContainer config={chartConfig}>
        <RadialBarChart
          width={250}
          height={250}
          innerRadius="30%"
          outerRadius="80%"
          data={radialBarData}
          startAngle={180}
          endAngle={0}
        >
          <RadialBar
            minAngle={15}
            label={{ position: "insideStart", fill: "#fff" }}
            background
            dataKey="uv"
          />
          <Legend
            iconSize={10}
            layout="vertical"
            verticalAlign="middle"
            wrapperStyle={{ right: 0 }}
          />
          <Tooltip />
        </RadialBarChart>
      </ChartContainer>

      {/* Composed Chart */}
      <ChartContainer config={chartConfig}>
        <ComposedChart data={composedData}>
          <CartesianGrid stroke="#f5f5f5" />
          <XAxis dataKey="name" />
          <YAxis />
          <ChartTooltip content={<ChartTooltipContent />} />
          <ChartLegend content={<ChartLegendContent />} />
          <Area
            type="monotone"
            dataKey="omkostninger"
            fill="var(--color-udgifter)"
            stroke="var(--color-udgifter)"
          />
          <Bar dataKey="total" barSize={20} fill="var(--color-total)" />
          <Line type="monotone" dataKey="salg" stroke="var(--color-salg)" />
        </ComposedChart>
      </ChartContainer>

      {/* Scatter Chart */}
      <ChartContainer config={chartConfig}>
        <ScatterChart width={300} height={200}>
          <CartesianGrid />
          <XAxis type="number" dataKey="x" name="Omkostning" />
          <YAxis type="number" dataKey="y" name="Indtjening" />
          <ZAxis type="number" dataKey="z" range={[60, 400]} />
          <Tooltip cursor={{ strokeDasharray: "3 3" }} />
          <Scatter
            name="Data points"
            data={scatterData}
            fill="var(--color-salg)"
          />
        </ScatterChart>
      </ChartContainer>
    </main>
  );
}
