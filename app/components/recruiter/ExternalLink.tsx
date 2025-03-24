import clsx from "clsx";
import { buttonStyle } from "../../Mixins/button";

const iconClasses = "h-6 w-6";

export const ExternalLink = ({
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
