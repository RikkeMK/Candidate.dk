import { ExternalLink } from "../../../Base";
import { LinkIcon } from "./LinkIcon";

/**
 * ExternalLinks component for displaying a list of external links.
 *
 * @component
 * @param {Object} props - The component's props.
 * @param {string[]} props.links - An array of external links to display.
 * @returns {JSX.Element} The ExternalLinks component for rendering external links.
 */
export const ExternalLinks = ({ links }) => {
  return (
    <div className="mt-5 flex flex-wrap gap-2">
      {links.map((link) => (
        <ExternalLink key={link} to={link} className="">
          <LinkIcon link={link} />
        </ExternalLink>
      ))}
    </div>
  );
};
