import { Badge } from "~/components/ui/badge";
import { X } from "lucide-react";
import { cn } from "~/lib/utils";

interface SkillBadgeProps {
  colorTheme?: React.CSSProperties;
  active?: boolean;
  title: string;
  onRemove?: () => void;
  className?: string;
}

export const SkillBadge = ({
  colorTheme,
  active = false,
  title,
  onRemove,
  className,
}: SkillBadgeProps) => {
  const variant = active ? "secondary" : "outline";

  return (
    <Badge
      variant={variant}
      className={cn(
        "relative flex items-center justify-center rounded-3xl px-[10px] py-[3px] text-xs font-medium dark:bg-white dark:text-gray-600",
        onRemove ? "pr-9" : "",
        className,
      )}
      style={colorTheme}
    >
      {title}
      {onRemove && (
        <button
          className="absolute top-0 -right-px ml-2 h-full cursor-pointer rounded-e-full border-l border-gray-600 pr-[7px] pl-1 transition hover:bg-gray-600 hover:text-white"
          onClick={onRemove}
          type="button"
        >
          <X size={16} />
        </button>
      )}
    </Badge>
  );
};
