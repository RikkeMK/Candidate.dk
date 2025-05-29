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
  CardFooter,
  CardHeader,
  CardTitle,
} from "app/components/ui/card";

import type { ChartConfig } from "app/components/ui/chart";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "app/components/ui/chart";

type Props = {
  data: any[];
  config: ChartConfig;
  xKey: string; // typically "channel"
  yKey: string; // typically "count"
  title?: string;
  description?: string;
};

export function ContactedEducationsChart({
  data,
  config,
  xKey,
  yKey,
  description,
  title,
}: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && (
          <CardDescription>
            {description}
          </CardDescription>
        )}
      </CardHeader>
      <CardContent>
        <ChartContainer config={config}>
          <BarChart
            accessibilityLayer
            data={data}
            layout="vertical"
            margin={{
              left: -20,
              right: 16,
            }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey={xKey}
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              width={120}
            />
            <XAxis dataKey={yKey} type="number" hide />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="line" />}
            />
            <Bar
              dataKey={yKey}
              layout="vertical"
              fill={config[yKey]?.color}
              radius={4}
              minPointSize={3} // This ensures tiny bars for zero values
            >
              {/* Custom label that shows regardless of bar size */}
              <LabelList dataKey={yKey} position="right" offset={8} />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}
