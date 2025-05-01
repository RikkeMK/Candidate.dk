import { cn } from "~/lib/utils";

interface Heading1Props {
  title: string;
  className?: string;
}

/**
 * Simple H1 heading component that accepts a title prop
 *
 * @example
 * ```tsx
 * <Heading1 title="Page Title" />
 * <Heading1 title="Custom Title" className="text-blue mb-6" />
 * ```
 */
export default function Heading1({ title, className }: Heading1Props) {
  return (
    <h3
      className={cn(
        "text-md mb-4 font-semibold tracking-tight md:text-2xl",
        className,
      )}
    >
      {title}
    </h3>
  );
}
