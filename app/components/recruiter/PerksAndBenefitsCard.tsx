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

function renderIcon(icon: string, size = 24) {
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

export default function PerksAndBenefitsCard({
  icon,
  title,
}: {
  icon: string;
  title?: string;
}) {
  const displayIcon = renderIcon(icon, 35);

  return (
    <article className="dark:text-slate-300 bg-secondary dark:bg-slate-900 rounded-2xl px-8 py-12 flex flex-col gap-2 items-center justify-center shadow-md">
      <div className="flex flex-col items-center justify-center text-center">
        {displayIcon}
        {title && (
          <h4 className="font-medium text-lg text-gray-600">{title}</h4>
        )}
      </div>
    </article>
  );
}
