import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "app/components/ui/card";

import { TrendingUp } from "lucide-react";

type TopItem = {
  label: string;
  value: number;
};

type Props = {
  data: TopItem[];
  title?: string;
  description?: string;
  unit?: string;
  limit?: number;
  showRank?: boolean;
};

export function TopFilterList({
  data,
  title = "Top List",
  description = "",
  unit = "",
  limit = 10,
  showRank = true,
}: Props) {
  const sorted = [...data].sort((a, b) => b.value - a.value).slice(0, limit);

  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        {description && <CardDescription>{description}</CardDescription>}
      </CardHeader>
      <CardContent className="space-y-2">
        {sorted.length === 0 ? (
          <p className="text-muted-foreground italic">
            No data available for this period.
          </p>
        ) : (
          sorted.map((item, index) => (
            <div
              key={item.label}
              className="flex items-center justify-between border-b pb-1 text-sm"
            >
              <span className="text-muted-foreground truncate">
                {showRank ? `${index + 1}. ` : ""}
                {item.label}
              </span>
              <span className="font-medium">
                {item.value.toLocaleString()} {unit}
              </span>
            </div>
          ))
        )}
      </CardContent>
      <CardFooter className="text-muted-foreground flex gap-2 text-sm">
        <TrendingUp className="h-4 w-4" />
        Showing top {limit}
      </CardFooter>
    </Card>
  );
}
