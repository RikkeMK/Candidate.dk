import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "app/components/ui/card";
import { Link } from "react-router";

type TopItem = {
  id: string;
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

export function TopListChart({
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
        {sorted.map((item, index) => (
          <div
            key={item.label}
            className="flex items-center justify-between border-b pb-1 text-sm"
          >
            <span className="text-muted-foreground truncate">
              {showRank ? `${index + 1}. ` : ""}
              <Link
                to={`/candidates/${item.id}`}
                className="text-primary hover:underline"
              >
                {item.label}
              </Link>
            </span>
            <span className="font-medium">
              {item.value.toLocaleString()}
              {unit
                ? ` ${item.value === 1 ? unit.replace(/s$/, "") : unit}`
                : ""}
            </span>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
