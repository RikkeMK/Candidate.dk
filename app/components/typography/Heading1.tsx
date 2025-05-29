import { cn } from "~/lib/utils";

interface Heading1Props {
  children: string;
  className?: string;
}

/**
 * Simple H1 heading component that accepts a children prop
 *
 * @example
 * ```tsx
 * <Heading1>Custom title</Heading1>
 * <Heading1 className="text-blue mb-6">Custom Title</Heading1>
 * ```
 */
export default function Heading1({ children, className }: Heading1Props) {
  return (
    <h3
      className={cn(
        "text-md mb-4 font-semibold tracking-tight md:text-2xl",
        className,
      )}
    >
      {children}
    </h3>
  );
}
