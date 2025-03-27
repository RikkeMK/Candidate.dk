import { cn } from "~/lib/utils";
import { Button } from "~/components/ui/button";

interface ExternalLinkProps {
  title?: string;
  className?: string;
  icon?: string;
  position?: "right" | "left";
  to?: string;
  children?: React.ReactNode;
  colorTheme?: React.CSSProperties;
  variant?: "default" | "secondary" | "outline" | "ghost" | "link";
}

export const ExternalLink = ({
  title,
  className,
  icon,
  position = "right",
  to,
  children,
  colorTheme,
  variant = "outline",
}: ExternalLinkProps) => {
  const protocolRegex = new RegExp("(^https?:|^mailto:)");
  const formattedUrl = to && protocolRegex.test(to) === false ? `//${to}` : to;

  if (!children) {
    return (
      <Button
        asChild
        variant={variant}
        className={cn(
          className,
          position === "right" ? "flex-row" : "flex-row-reverse",
        )}
        style={colorTheme}
      >
        <a href={formattedUrl} target="_blank" rel="noreferrer">
          {title && title}
          {icon && <img className="h-6 w-6" src={icon} alt={title ?? "icon"} />}
        </a>
      </Button>
    );
  }

  return (
    <a
      href={formattedUrl}
      target="_blank"
      rel="noreferrer"
      className={cn(
        className,
        position === "right" ? "flex-row" : "flex-row-reverse",
      )}
      style={colorTheme}
    >
      {title && title}
      {icon && <img className="h-6 w-6" src={icon} alt={title ?? "icon"} />}
      {children}
    </a>
  );
};
