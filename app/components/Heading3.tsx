import { cn } from "~/lib/utils";

interface Heading3Props {
  title: string;
  className?: string;
}

/**
 * Simple H3 heading component that accepts a title prop
 *
 * @example
 * ```tsx
 * <Heading3 title="Page Title" />
 * <Heading3 title="Custom Title" className="text-blue mb-6" />
 * ```
 */
export default function Heading3({ title, className }: Heading3Props) {
  return (
    <h3
      className={cn(
        "text-md tracking-tight md:text-md",
        className,
      )}
    >
      {title}
    </h3>
  );
}
