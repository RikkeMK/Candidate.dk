import clsx from "clsx";
import { buttonStyle } from "./MixinButton";

const iconClasses = "h-6 w-6";

interface ExternalLinkProps {
  title?: string;
  className?: string;
  icon?: string;
  position?: "right" | "left";
  to?: string;
  children?: React.ReactNode;
  colorTheme?: React.CSSProperties;
}

export const ExternalLink: React.FC<ExternalLinkProps> = ({
  title,
  className,
  icon,
  position,
  to,
  children,
  colorTheme,
}) => {
  const protocolRegex = new RegExp("(^https?:|^mailto:)");
  if (to && protocolRegex.test(to) === false) {
    to = `//${to}`;
  }
  return (
    <a
      href={to}
      target="_blank"
      rel="noreferrer"
      className={clsx(
        className,
        !children && buttonStyle,
        position === "right" ? "flex-row" : "flex-row-reverse",
      )}
      style={colorTheme}
    >
      {title && title}
      {icon && <img className={iconClasses} src={icon} alt={title ?? "icon"} />}
      {children}
    </a>
  );
};
