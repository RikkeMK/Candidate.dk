import { cn } from "~/lib/utils";

// typescript usage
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
export default function Heading1({ children, className }: Heading1Props) { // typescript usage
  return (
    <h3
      className={cn(
        "mb-4 text-xl font-bold tracking-tight md:text-3xl",
        className,
      )}
    >
      {children}
    </h3>
  );
}
