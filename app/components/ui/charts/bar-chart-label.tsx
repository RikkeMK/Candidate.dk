"use client";

import { TrendingUp } from "lucide-react";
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

export function BarChartHzCom({
  data,
  config,
  xKey,
  yKey,
  title = "Horizontal Bar Chart",
  description = "",
}: Props) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent>
        <ChartContainer config={config}>
          <BarChart
            accessibilityLayer
            data={data}
            layout="vertical"
            margin={{ right: 16 }}
          >
            <CartesianGrid horizontal={false} />
            <YAxis
              dataKey={xKey}
              type="category"
              tickLine={false}
              tickMargin={10}
              axisLine={false}
              hide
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
            >
              <LabelList
                dataKey={xKey}
                position="insideLeft"
                offset={8}
                className="fill-[var(--background)]"
                fontSize={12}
              />
              <LabelList
                dataKey={yKey}
                position="right"
                offset={8}
                className="fill-foreground"
                fontSize={12}
              />
            </Bar>
          </BarChart>
        </ChartContainer>
      </CardContent>
      <CardFooter className="flex-col items-start gap-2 text-sm">
        <div className="flex gap-2 leading-none font-medium bg-green-700/10 p-2 rounded-sm">
          Trending up by 5.2% <TrendingUp className="h-4 w-4" />
        </div>
        {/* <div className="text-muted-foreground leading-none">
          Internship source breakdown
        </div> */}
      </CardFooter>
    </Card>
  );
}
