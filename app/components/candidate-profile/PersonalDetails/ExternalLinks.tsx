import { Globe, GlobeLock } from "lucide-react";

interface ExternalLinksProps {
  links: string[];
}

export default function ExternalLinks({ links }: ExternalLinksProps) {
  return (
    <div className="flex gap-2 justify-center mt-2">
      {links.includes("linkedin") && (
        <a
          href="https://linkedin.com"
          target="_blank"
          rel="noopener noreferrer"
        >
          <Globe />
        </a>
      )}
      {links.includes("github") && (
        <a href="https://github.com" target="_blank" rel="noopener noreferrer">
          <Globe/>
        </a>
      )}
    </div>
  );
}
