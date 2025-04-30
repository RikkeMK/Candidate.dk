import { cn } from "~/lib/utils";

interface Heading2Props {
  title: string;
  className?: string;
}

/**
 * Simple H2 heading component that accepts a title prop
 *
 * @example
 * ```tsx
 * <Heading2 title="Page Title" />
 * <Heading2 title="Custom Title" className="text-blue mb-6" />
 * ```
 */
export default function Heading2({ title, className }: Heading2Props) {
  return (
    <h2
      className={cn(
        "text-md tracking-tight md:text-lg",
        className,
      )}
    >
      {title}
    </h2>
  );
}
