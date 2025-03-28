import { ExternalLink } from "./ExternalLink";
import { LinkIcon } from "./LinkIcon";
import { cn } from "~/lib/utils";

/**
 * ExternalLinks component for displaying a list of external links.
 *
 * @component
 * @param {Object} props - The component's props.
 * @param {string[]} props.links - An array of external links to display.
 * @returns {JSX.Element} The ExternalLinks component for rendering external links.
 */
interface ExternalLinksProps {
  links: string[];
  className?: string;
}

export const ExternalLinks = ({ links, className }: ExternalLinksProps) => {
  if (!links || links.length === 0) {
    return null;
  }

  return (
    <div className={cn("mt-5 flex flex-wrap gap-2", className)}>
      {links.map((link: string) => (
        <ExternalLink key={link} to={link}>
          <LinkIcon link={link} />
        </ExternalLink>
      ))}
    </div>
  );
};
