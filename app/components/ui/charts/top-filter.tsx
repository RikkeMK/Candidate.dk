import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "app/components/ui/card";
import { Button } from "app/components/ui/button";
import { TrendingUp, TrendingDown } from "lucide-react";
import { useState } from "react";

type TopItem = {
  label: string;
  value: number;
  previousValue?: number;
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
            {visibleData.map((item, index) => {
              const current = item.value ?? 0;
              const previous = item.previousValue ?? 0;
              const diff = current - previous;

              const isPositive = diff > 0;
              const isNegative = diff < 0;
              const isEqual = diff === 0;

              return (
                <div
                  key={item.label}
                  className="flex items-center justify-between border-b pb-1 text-sm"
                >
                  <span className="text-muted-foreground truncate">
                    {showRank ? `${index + 1}. ` : ""}
                    {item.label}
                  </span>
                  <span className="flex items-center gap-2 font-medium">
                    {current.toLocaleString()}{" "}
                    {current === 1 ? unit.replace(/es$/, "") : unit}
                    {item.previousValue !== undefined && (
                      <>
                        {isPositive && (
                          <span className="bg-green/10 flex items-center rounded-sm px-2 py-0.5 text-xs text-green-700">
                            <TrendingUp className="mr-1 h-4 w-4" />+{diff}
                          </span>
                        )}
                        {isNegative && (
                          <span className="bg-destructive/10 flex items-center rounded-sm px-2 py-0.5 text-xs text-red-700">
                            <TrendingDown className="mr-1 h-4 w-4" />
                            {diff}
                          </span>
                        )}
                        {isEqual && (
                          <span className="bg-muted text-muted-foreground flex items-center rounded-sm px-2 py-0.5 text-xs">
                            —
                          </span>
                        )}
                      </>
                    )}
                  </span>
                </div>
              );
            })}
            {sorted.length > initialVisible && (
              <div className="pt-2">
                <Button
                  variant="link"
                  size="sm"
                  onClick={toggleExpanded}
                  className="text-primary m-0 p-0 text-sm"
                >
                  {expanded ? "See less" : "See more"}
                </Button>
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}
