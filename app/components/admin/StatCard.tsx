import { Card, CardContent, CardHeader, CardTitle } from "~/components/ui/card";
import { cn } from "~/lib/utils";
import Paragraph from "../typography/Paragraph";

interface StatCardProps {
  title: string;
  value: number;
  description?: string;
  icon?: React.ReactNode;
  className?: string;
}

export function StatCard({
  title,
  value,
  description,
  icon,
  className,
}: StatCardProps) {
  return (
    <Card className={cn("gap-1", className)}>
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="text-sm font-medium md:text-base">
          {title}
        </CardTitle>
        {icon && <div className="text-muted-foreground h-4 w-4">{icon}</div>}
      </CardHeader>
      <CardContent className="flex flex-col items-start justify-start gap-2 pt-1">
        <div className="text-blue text-2xl font-bold md:text-3xl">{value}</div>
        {description && (
          <Paragraph className="text-muted-foreground text-sm">
            {description}
          </Paragraph>
        )}
      </CardContent>
    </Card>
  );
}
