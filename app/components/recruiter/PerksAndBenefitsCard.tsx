import {
  CheckCircle,
  Coffee,
  Dumbbell,
  CalendarHeart,
  Umbrella,
  Stethoscope,
  TreePalm,
  Dog,
  PiggyBank,
  GraduationCap,
  Bus,
  Utensils,
  Tag,
} from "lucide-react";
import { Card, CardContent } from "~/components/ui/card";
import { cn } from "~/lib/utils";

function renderIcon(icon: string, size = 35) {
  switch (icon) {
    case "checkmark":
      return <CheckCircle size={size} />;
    case "beverages":
      return <Coffee size={size} />;
    case "gym":
      return <Dumbbell size={size} />;
    case "events":
      return <CalendarHeart size={size} />;
    case "paid-holiday":
      return <Umbrella size={size} />;
    case "sick-pay":
      return <Stethoscope size={size} />;
    case "remote":
      return <TreePalm size={size} />;
    case "pet-friendly":
      return <Dog size={size} />;
    case "pension":
      return <PiggyBank size={size} />;
    case "education":
      return <GraduationCap size={size} />;
    case "transportation":
      return <Bus size={size} />;
    case "food":
      return <Utensils size={size} />;
    case "discounts":
      return <Tag size={size} />;
    default:
      return <CheckCircle size={size} />;
  }
}

interface PerksAndBenefitsCardProps {
  icon: string;
  title?: string;
  className?: string;
}

export default function PerksAndBenefitsCard({
  icon,
  title,
  className,
}: PerksAndBenefitsCardProps) {
  const displayIcon = renderIcon(icon);

  return (
    <Card
      className={cn(
        "flex flex-col items-center justify-center gap-2 py-6",
        className,
      )}
    >
      <CardContent className="flex flex-col items-center justify-center p-0 text-center">
        {displayIcon}
        {title && (
          <h4 className="mt-2 text-lg font-medium text-gray-600">{title}</h4>
        )}
      </CardContent>
    </Card>
  );
}
