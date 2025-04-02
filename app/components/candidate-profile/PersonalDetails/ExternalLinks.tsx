import { Globe } from "lucide-react";
interface ExternalLinksProps {
  links: string[];
}

export default function ExternalLinks({ links }: ExternalLinksProps) {
  return (
    <div className="mt-2 flex justify-center gap-2">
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
          <Globe />
        </a>
      )}
    </div>
  );
}
