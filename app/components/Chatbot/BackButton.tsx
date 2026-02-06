import { ArrowLeft } from "lucide-react";
import type { FC } from "react";
import type { ColorTheme } from "~/utils/chatThemes";

interface BackButtonProps {
  onClick: () => void;
  theme: ColorTheme;
}

const BackButton: FC<BackButtonProps> = ({ onClick, theme }) => {
  return (
    <button
      onClick={onClick}
      className="flex h-6 w-6 items-center justify-center rounded-full transition-colors"
      style={{
        color: theme.colors.text,
        backgroundColor: "transparent",
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = theme.colors.hover;
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = "transparent";
      }}
    >
      <ArrowLeft className="h-4 w-4 cursor-pointer" />
    </button>
  );
};

export default BackButton;
