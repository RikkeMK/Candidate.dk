import {
  Linkedin,
  Globe,
  Instagram,
  Facebook,
  Github,
  Twitter,
  Figma,
} from "lucide-react";

/**
 * LinkIcon component for rendering icons based on the provided link.
 *
 * @component
 * @param {Object} props - The component's props.
 * @param {string} props.link - The external link to determine the icon.
 * @param {number} [props.size] - The size of the icon (optional, default is 28).
 * @returns {JSX.Element} The LinkIcon component for displaying an icon based on the link.
 */
interface LinkIconProps {
  link: string;
  size?: number;
}

export const LinkIcon = ({ link, size = 28 }: LinkIconProps) => {
  const classes =
    "transform opacity-50 transition-all duration-300 ease-in-out hover:opacity-100";
  if (link.includes("linkedin")) {
    return <Linkedin size={size} className={classes} />;
  } else if (link.includes("facebook")) {
    return <Facebook size={size} className={classes} />;
  } else if (link.includes("instagram")) {
    return <Instagram size={size} className={classes} />;
  } else if (link.includes("github")) {
    return <Github size={size} className={classes} />;
  } else if (link.includes("twitter")) {
    return <Twitter size={size} className={classes} />;
  } else if (link.includes("figma")) {
    return <Figma size={size} className={classes} />;
  } else {
    return <Globe size={size} className={classes} />;
  }
};
