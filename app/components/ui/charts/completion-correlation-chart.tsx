import {
  Bar,
  BarChart,
  CartesianGrid,
  LabelList,
  XAxis,
  YAxis,
} from "recharts";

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

type CompletionDataPoint = {
  _id: string;
  averageContacts: number;
  candidateCount: number;
};

type Props = {
  completenessData: CompletionDataPoint[];
  config: ChartConfig;
  xKey?: string;
  yKey?: string;
  title?: string;
  description?: string;
  xKeyLabel?: string;
  yKeyLabel?: string;
};

export function CompletionCorrelationChart({
  completenessData,
  config,
  xKey,
  yKey,
  title,
  description,
  xKeyLabel,
  yKeyLabel,
}: Props) {
  // Format data for the chart
  const chartData = completenessData.map((item) => ({
    bucket: item._id,
    average: parseFloat(item.averageContacts.toFixed(1)),
    count: item.candidateCount,
  }));

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{description}</CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={config}>
          <BarChart
            accessibilityLayer
            data={chartData}
            margin={{ top: 20, right: 20, bottom: 20, left: 20 }}
          >
            <CartesianGrid vertical={false} />
            <XAxis
              dataKey={xKey}
              label={{
                value: xKeyLabel,
                position: "insideBottom",
                offset: -10,
              }}
            />
            <YAxis
              label={{
                value: yKeyLabel,
                angle: -90,
                position: "insideLeft",
                offset: -10,
                style: { textAnchor: "middle" },
              }}
              tickFormatter={(value) => Number(value).toFixed(1)}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            {yKey && (
              <Bar
                dataKey={yKey}
                fill={config[yKey]?.color || "#0ea5e9"}
                radius={4}
                minPointSize={3}
              >
                <LabelList
                  dataKey={yKey}
                  position="top"
                  formatter={(value: number) => value.toFixed(1)}
                />
              </Bar>
            )}
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
