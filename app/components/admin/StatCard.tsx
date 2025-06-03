import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";
import Paragraph from "../typography/Paragraph";
import { TrendingDown, TrendingUp } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number | null | undefined;
  difference: number | 0;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function StatCard({
  title,
  value,
  difference,
  description,
  icon,
  className,
}: StatCardProps) {
  let positive = true;
  if (difference && difference < 0) {
    positive = false;
  }

  return (
    <Card className={cn("gap-1", className)}>
      <CardHeader className="flex flex-row items-start justify-between gap-2 md:gap-6">
        <CardTitle className="text-sm font-medium md:text-lg">
          {title}
        </CardTitle>
        {icon && (
          <div className="text-muted-foreground h-4 w-4 pt-2">{icon}</div>
        )}
      </CardHeader>
      <CardContent className="flex flex-col items-start justify-start gap-2 pt-1">
        <div className="text-blue text-2xl font-bold md:text-3xl">{value}</div>
        <>
          {positive ? (
            <div className="bg-green/10 text-foreground flex max-h-fit flex-row place-items-center rounded-sm px-2 py-0.5 text-sm">
              <TrendingUp className="mr-1 h-4"></TrendingUp> +{difference | 0}
            </div>
          ) : (
            <div className="bg-destructive/10 text-foreground flex max-h-fit flex-row place-items-center rounded-sm px-2 py-0.5 text-sm">
              <TrendingDown className="mr-1 h-4"></TrendingDown> {difference}
            </div>
          )}
        </>
      </CardContent>
    </Card>
  );
}
