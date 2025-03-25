import { clsx } from "clsx";
import { X } from "lucide-react";

interface SkillBadgeProps {
  colorTheme: React.CSSProperties;
  active: boolean;
  title: string;
  onRemove?: () => void;
}

export const SkillBadge = ({
  colorTheme,
  active,
  title,
  onRemove,
}: SkillBadgeProps) => {
  return (
    <li
      style={colorTheme}
      className={clsx(
        "relative flex items-center justify-center rounded-3xl border-2 border-gray-600 px-[10px] py-[3px] text-xs text-gray-600  dark:bg-white dark:border-none font-medium",
        {
          "bg-gray-600 text-white": active,
        },
        onRemove ? "pr-9" : "",
      )}
    >
      {title}
      {onRemove && (
        <button
          className="ml-2 cursor-pointer transition hover:bg-gray-600 hover:text-white border-l border-gray-600 pl-1 pr-[7px] absolute -right-px top-0 h-full rounded-e-full"
          onClick={onRemove}
        >
          <X size={16} />
        </button>
      )}
    </li>
  );
};
