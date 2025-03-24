import { Link } from "react-router";
import { Edit2 } from "lucide-react";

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

interface EditButtonProps {
  colorTheme?: string;
  to?: string;
  title?: string;
  withBackground?: boolean;
  [key: string]: any;
}

export const EditButton: React.FC<EditButtonProps> = ({
  colorTheme,
  to,
  title,
  withBackground,
  ...props
}) => (
  <Link
    to={to}
    title={title}
    className="inline-block transition-all hover:text-black dark:hover:text-white opacity-60 hover:opacity-100"
    {...props}
  >
    {withBackground ? (
      <div className="rounded-full bg-secondary p-2 shadow-lg">
        <Edit2 />
      </div>
    ) : (
      <Edit2 />
    )}
  </Link>
);
