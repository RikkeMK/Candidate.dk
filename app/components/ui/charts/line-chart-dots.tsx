import { CartesianGrid, Line, LineChart, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "../card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "../chart";

type Props = {
  data: any[];
  config: ChartConfig;
  xKey: string;
  yKey: string;
  title?: string;
  description?: string;
  xAxisLabel?: string;
  yAxisLabel?: string;
};

export function LineChartDots({
  title,
  description,
  data,
  config,
  xKey,
  yKey,
  xAxisLabel,
  yAxisLabel,
}: Props) {
  // Calculate the max value in the data plus some padding
  const maxValue =
    data.length > 0 ? Math.max(...data.map((item) => item[yKey])) : 0;

  // Add 30% padding to the top for better visualization
  const yAxisMax = Math.ceil(maxValue * 1.3);

  return (
    <Card className="bg-background">
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <div className="h-80 w-full">
          <ChartContainer config={config} className="!aspect-auto h-full">
            <LineChart
              data={data}
              margin={{ top: 5, right: 30, left: 20, bottom: 30 }}
            >
              <CartesianGrid vertical={false} />
              <YAxis
                dataKey={yKey}
                type="number"
                // Set dynamic domain with padding instead of fixed range
                domain={[0, yAxisMax]}
                // Remove percentage formatting
                tickFormatter={(value) => `${value}`}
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
              <Line
                dataKey={yKey}
                type="natural"
                stroke="#242887"
                strokeWidth={2}
                dot={{
                  fill: "#242887",
                }}
                activeDot={{
                  r: 6,
                }}
              />
            </LineChart>
          </ChartContainer>
        </div>
      </CardContent>
    </Card>
  );
}
