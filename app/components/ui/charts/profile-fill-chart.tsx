import { BarChart, Bar, XAxis, YAxis, CartesianGrid } from "recharts";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "app/components/ui/card";
import type { ChartConfig } from "app/components/ui/chart";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "app/components/ui/chart";

type ProfileSectionData = {
  section: string;
  percentage: number;
};

type Props = {
  data: ProfileSectionData[];
  config: ChartConfig;
  xKey: string; // typically "channel"
  yKey: string; // typically "count"
  title?: string;
  description?: string;
  height?: number;
  xAxisLabel?: string;
  yAxisLabel?: string;
};

export function ProfileFillChart({
  data,
  config,
  xKey,
  yKey,
  title,
  description,
  height,
  xAxisLabel,
  yAxisLabel,
}: Props) {
  return (
    <Card className="bg-background">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="h-56 w-full">
          <ChartContainer config={config} className="!aspect-auto h-full">
            <BarChart
              layout="horizontal"
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 30 }}
            >
              <CartesianGrid vertical={false} />
              <YAxis
                dataKey={yKey}
                type="number"
                domain={[0, 100]}
                tickFormatter={(value) => `${value} %`}
                label={{
                  value: yAxisLabel,
                  angle: -90,
                  position: "insideLeft",
                  style: { textAnchor: "middle" },
                }}
              />
              <XAxis
                dataKey={xKey}
                type="category"
                label={{
                  value: xAxisLabel,
                  position: "bottom",
                  offset: 15,
                  style: { textAnchor: "middle" },
                }}
              />
              <ChartTooltip
                cursor={false}
                content={<ChartTooltipContent indicator="line" />}
              />
              <Bar
                dataKey={yKey}
                fill={config.percentage?.color || "#242887"}
                radius={4}
              />
            </BarChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
