import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "app/components/ui/card";
import { Button } from "app/components/ui/button";

import { TrendingUp, TrendingDown } from "lucide-react";
import { useState } from "react";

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
  initialVisible?: number;
};

export function TopFilterList({
  data,
  title = "Top List",
  description = "",
  unit = "",
  limit = 10,
  showRank = true,
  initialVisible = 5,
}: Props) {
  const sorted = [...data].sort((a, b) => b.value - a.value).slice(0, limit);
  const [expanded, setExpanded] = useState(false);

  const visibleData = expanded ? sorted : sorted.slice(0, initialVisible);

  const toggleExpanded = () => setExpanded(!expanded);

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
          <>
            {visibleData.map((item, index) => (
              <div
                key={item.label}
                className="flex items-center justify-between border-b pb-1 text-sm"
              >
                <span className="text-muted-foreground truncate">
                  {showRank ? `${index + 1}. ` : ""}
                  {item.label}
                </span>
                <span className="font-medium">
                  {item.value.toLocaleString()}{" "}
                  {item.value === 1
                    ? unit.replace(/es$/, "") // ental
                    : unit}
                </span>
              </div>
            ))}
            {sorted.length > initialVisible && (
              <div className="pt-2">
                <Button
                  variant="link"
                  size="sm"
                  onClick={toggleExpanded}
                  className="text-primary m-0 p-0 text-sm"
                >
                  {expanded ? "Se færre" : "Se flere"}
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
