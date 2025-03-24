import { Link } from "react-router";
import { Camera } from "lucide-react";

/**
 * EditButton component for displaying an edit button with an optional link or background.
 *
 * @component
 * @param {Object} props - The component props.
 * @param {string} [props.to] - The link URL. If provided, the button will be a Link component.
 * @param {string} [props.title] - The title attribute for the link.
 * @param {boolean} [props.withBackground] - If true, the button will have a rounded background.
 * @returns {React.Element} The rendered EditButton component.
 * @example
 *
 */

interface ChangeCoverProps {
  to: string;
  title?: string;
  withBackground?: boolean;
}

export const ChangeCover: React.FC<ChangeCoverProps> = ({
  to,
  title,
  withBackground,
}) => (
  <Link
    to={to}
    title={title}
    className="inline-block transition-all hover:text-black"
  >
    {withBackground ? (
      <div className="rounded-full bg-secondary p-2 shadow-lg">
        <Camera />
      </div>
    ) : (
      <Camera />
    )}
  </Link>
);
